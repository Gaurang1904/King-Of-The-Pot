// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract PotGame is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;
    
    // Constants
    uint256 public constant BPS_DENOMINATOR = 10000;
    uint256 public constant FALLBACK_BLOCKS = 43200; 
    address public immutable USDC;
    
    // State variables
    struct RoomConfig {
        uint256 seedAmount;
        uint256 stepBps;
        uint256 refundBps;
        uint256 rakeBps;
        uint256 timerBlocks;
    }
    
    struct Room {
        uint256 id;
        uint8 roomType;
        address token;
        address creator;
        address currentKing;
        uint256 currentBid;
        uint256 expiryBlock;
        uint256 totalPot;
        bool finalized;
        bool started;
        uint256 createdBlock;
    }
    
    // Storage
    mapping(uint8 => RoomConfig) public roomConfigs;
    mapping(uint256 => Room) public rooms;
    mapping(uint256 => mapping(address => bool)) public wasKing;
    
    uint256 public roomCounter;
    address public protocolWallet;
    
    // Events
    event RoomCreated(uint256 indexed roomId, address indexed creator, uint8 roomType);
    event RoomCancelled(uint256 indexed roomId, address indexed creator, uint256 refund);
    event RoomStarted(uint256 indexed roomId, address indexed firstPlayer, uint256 expiryBlock);
    event NewKing(uint256 indexed roomId, address indexed king, uint256 bid, uint256 expiryBlock);
    event KingDethroned(uint256 indexed roomId, address indexed oldKing, uint256 refund, uint256 loss);
    event RoomFinalized(uint256 indexed roomId, address indexed winner, uint256 payout, address finalizer, uint256 reward);

    constructor(address _protocolWallet, address _usdcToken) Ownable(msg.sender) {
        require(_protocolWallet != address(0), "Invalid protocol wallet");
        require(_usdcToken != address(0), "Invalid USDC");
        
        protocolWallet = _protocolWallet;
        USDC = _usdcToken;
        
        // Casual: 10 USDC, +15%, 90% refund, 5% rake, 5min
        roomConfigs[0] = RoomConfig({
            seedAmount: 10e6,
            stepBps: 11500,
            refundBps: 9000,
            rakeBps: 500,
            timerBlocks: 150
        });
        
        // Degen: 20 USDC, +20%, 75% refund, 5% rake, 3min
        roomConfigs[1] = RoomConfig({
            seedAmount: 20e6,
            stepBps: 12000,
            refundBps: 7500,
            rakeBps: 500,
            timerBlocks: 90
        });
        
        // High Roller: 100 USDC, +15%, 80% refund, 4.5% rake, 5min
        roomConfigs[2] = RoomConfig({
            seedAmount: 100e6,
            stepBps: 11500,
            refundBps: 8000,
            rakeBps: 450,
            timerBlocks: 150
        });
    }

    function setProtocolWallet(address _wallet) external onlyOwner {
        require(_wallet != address(0), "Invalid wallet");
        protocolWallet = _wallet;
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function createRoom(uint8 roomType) external nonReentrant whenNotPaused returns (uint256) {
        require(roomType <= 2, "Invalid room type");
        
        RoomConfig memory config = roomConfigs[roomType];
        uint256 roomId = roomCounter++;
        
        IERC20(USDC).safeTransferFrom(msg.sender, address(this), config.seedAmount);
        
        rooms[roomId] = Room({
            id: roomId,
            roomType: roomType,
            token: USDC,
            creator: msg.sender,
            currentKing: address(0),
            currentBid: 0,
            expiryBlock: 0,
            totalPot: config.seedAmount,
            finalized: false,
            started: false,
            createdBlock: block.number
        });
        
        emit RoomCreated(roomId, msg.sender, roomType);
        return roomId;
    }

    function cancelRoom(uint256 roomId) external nonReentrant {
        Room storage room = rooms[roomId];
        require(msg.sender == room.creator, "Not creator");
        require(!room.started, "Room already started");
        require(!room.finalized, "Already finalized");
        
        room.finalized = true;
        
        IERC20(USDC).safeTransfer(room.creator, room.totalPot);
        
        emit RoomCancelled(roomId, room.creator, room.totalPot);
    }

    function overtake(uint256 roomId, uint256 amount) external nonReentrant whenNotPaused {
        Room storage room = rooms[roomId];
        require(!room.finalized, "Room finalized");
        require(msg.sender != room.creator, "Creator cannot play");
        
        RoomConfig memory config = roomConfigs[room.roomType];
        
        if (!room.started) {
            require(amount >= config.seedAmount, "Insufficient first bid");
            require(block.number < room.createdBlock + FALLBACK_BLOCKS, "Room expired");
            
            IERC20(USDC).safeTransferFrom(msg.sender, address(this), amount);
            
            room.currentKing = msg.sender;
            room.currentBid = amount;
            room.totalPot += amount;
            room.started = true;
            room.expiryBlock = block.number + config.timerBlocks;
            
            wasKing[roomId][msg.sender] = true;
            
            emit RoomStarted(roomId, msg.sender, room.expiryBlock);
            emit NewKing(roomId, msg.sender, amount, room.expiryBlock);
            
        } else {
            require(block.number < room.expiryBlock, "Room expired");
            
            uint256 minBid = (room.currentBid * config.stepBps) / BPS_DENOMINATOR;
            require(amount >= minBid, "Bid too low");
            
            address oldKing = room.currentKing;
            uint256 oldBid = room.currentBid;
            
            uint256 refund = (oldBid * config.refundBps) / BPS_DENOMINATOR;
            uint256 loss = oldBid - refund;

            room.currentKing = msg.sender;
            room.currentBid = amount;
            room.totalPot = room.totalPot + amount - refund;
            
            IERC20(USDC).safeTransferFrom(msg.sender, address(this), amount);
            IERC20(USDC).safeTransfer(oldKing, refund);
            
            room.expiryBlock = block.number + config.timerBlocks;
            
            wasKing[roomId][msg.sender] = true;
            
            emit KingDethroned(roomId, oldKing, refund, loss);
            emit NewKing(roomId, msg.sender, amount, room.expiryBlock);
        }
    }
    
    function finalize(uint256 roomId) external nonReentrant whenNotPaused {
        Room storage room = rooms[roomId];
        require(!room.finalized, "Already finalized");
        require(room.started, "Room not started");
        require(block.number >= room.expiryBlock, "Room not expired");
        
        uint256 blocksSinceExpiry = block.number - room.expiryBlock;
        uint256 reward = 0;
        
        
        if (blocksSinceExpiry < FALLBACK_BLOCKS) {
            require(msg.sender == room.currentKing, "Only winner can finalize");
        } else {
            // 24h+: anyone can finalize, gets reward
        if (room.totalPot > 100e6) {
            reward = room.totalPot >= 0.5e6 ? 0.5e6 : 0;
        } else {
            reward = room.totalPot >= 1e6 ? 1e6 : 0;
        }
    }
        
        room.finalized = true;
        uint256 potAfterReward = room.totalPot - reward;
        RoomConfig memory config = roomConfigs[room.roomType];
        uint256 rake = (potAfterReward * config.rakeBps) / BPS_DENOMINATOR;
        uint256 payout = potAfterReward - rake;
        uint256 protocolShare = rake / 2;
        uint256 creatorShare = rake - protocolShare;
        
        if (reward > 0) {
            IERC20(USDC).safeTransfer(msg.sender, reward);
        }
        IERC20(USDC).safeTransfer(room.currentKing, payout);
        IERC20(USDC).safeTransfer(protocolWallet, protocolShare);
        IERC20(USDC).safeTransfer(room.creator, creatorShare);
        
        emit RoomFinalized(roomId, room.currentKing, payout, msg.sender, reward);
    }
    
    function getRoom(uint256 roomId) external view returns (Room memory) {
        return rooms[roomId];
    }
    
    function getMinNextBid(uint256 roomId) external view returns (uint256) {
        Room memory room = rooms[roomId];
        if (!room.started) {
            return roomConfigs[room.roomType].seedAmount;
        }
        RoomConfig memory config = roomConfigs[room.roomType];
        return (room.currentBid * config.stepBps) / BPS_DENOMINATOR;
    }
    
    function canFinalize(uint256 roomId, address caller) external view returns (bool) {
        Room memory room = rooms[roomId];
        if (room.finalized || !room.started || block.number < room.expiryBlock) {
            return false;
        }
        
        uint256 blocksSinceExpiry = block.number - room.expiryBlock;
        if (blocksSinceExpiry < FALLBACK_BLOCKS) {
            return caller == room.currentKing;
        }
        return true;
    }
    
    function getBlocksRemaining(uint256 roomId) external view returns (uint256) {
        Room memory room = rooms[roomId];
        if (!room.started || room.finalized) {
            return 0;
        }
        if (block.number >= room.expiryBlock) {
            return 0;
        }
        return room.expiryBlock - block.number;
    }
}