// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title PotGame - Secure King of the Hill Game
 * @notice A competitive bidding game where players compete to be the last king when the timer expires
 * @dev Implements pull payment pattern. MEV protection via Flashbots RPC (client-side)
 */
contract PotGame is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    // ===== Constants =====
    uint256 public constant BPS_DENOMINATOR = 10_000;

    // Winner-only finalize window (after expiry). After this, anyone can finalize.
    uint256 public constant FINALIZE_GRACE_PERIOD = 1 hours;

    // If a non-winner finalizes after grace, they get 1% of total pot.
    uint256 public constant FINALIZER_REWARD_BPS = 100; // 1%
    
    // Maximum duration from room start - prevents infinite games
    uint256 public constant MAX_ROOM_DURATION = 48 hours;

    // Room creation fee (non-refundable, charged on room creation, prevents spam)
    uint256 public roomCreationFee = 1e6; // 1 USDC

    // Minimum time before creator can cancel (prevents front-run griefing)
    uint256 public constant MIN_CANCEL_AGE = 5 minutes;

    address public immutable USDC;
    address public protocolWallet;

    // ===== Enums =====
    enum RoomState {
        Created,    // Room created, waiting for first bid
        Active,     // Room has started, accepting bids
        Cancelled,  // Room cancelled by creator
        Finalized   // Room completed and rewards distributed
    }

    // ===== Custom Errors (Gas Efficient) =====
    error RoomNotFound(uint256 roomId);
    error RoomAlreadyFinalized(uint256 roomId);
    error RoomAlreadyStarted(uint256 roomId);
    error RoomNotActive(uint256 roomId);
    error RoomExpired(uint256 roomId);
    error RoomNotExpired(uint256 roomId);
    error InsufficientBid(uint256 provided, uint256 required);
    error Unauthorized(address caller);
    error InvalidRoomType(uint8 roomType);
    error CreatorCannotPlay(uint256 roomId);
    error InvalidAmount();
    error NothingToWithdraw();
    error CancelTooEarly(uint256 roomId);
    error InsufficientAllowance();
    error InvalidRoomState(uint256 roomId, RoomState currentState);

    // ===== Config & State =====
    struct RoomConfig {
        uint256 seedAmount;         // USDC is 6 decimals
        uint256 stepBps;            // 11500 = +15%, 12000 = +20%
        uint256 refundBps;          // 8000 = 80%, 7000 = 70%
        uint256 protocolRakeBps;    // 1200 = 12%
        uint256 creatorRakeBps;     // 300 = 3%
        uint256 creatorMaxReward;   // Maximum creator reward in USDC (with 6 decimals)
        uint256 timerDuration;      // 5 minutes
    }

    struct Room {
        uint8 roomType;
        address creator;
        address currentKing;
        address token; // fixed to USDC in this version
        uint256 currentBid;
        uint256 expiryTime;       // timestamp when room expires
        uint256 totalPot;
        uint256 createdTimestamp; // for analytics and cancel validation
        uint256 startTime;        // timestamp when room started
        RoomState state;
    }

    mapping(uint8 => RoomConfig) public roomConfigs;
    mapping(uint256 => Room) public rooms;
    uint256 public roomCounter;

    // Pull payment pattern - prevents DoS attacks
    mapping(address => uint256) public pendingWithdrawals;

    // ===== Events =====
    event RoomCreated(uint256 indexed roomId, address indexed creator, uint8 indexed roomType, uint256 creationFee);
    event RoomCancelled(uint256 indexed roomId, address indexed creator, uint256 refund);
    event RoomStarted(uint256 indexed roomId, address indexed firstPlayer, uint256 expiryTime);
    event NewKing(uint256 indexed roomId, address indexed king, uint256 bid, uint256 expiryTime);
    event KingDethroned(
        uint256 indexed roomId,
        address indexed oldKing,
        address indexed newKing,
        uint256 refund,
        uint256 loss
    );
    event RoomFinalized(
        uint256 indexed roomId,
        address indexed winner,
        uint256 payout,
        address indexed finalizer,
        uint256 finalizerReward
    );
    event WithdrawalQueued(uint256 indexed roomId, address indexed user, uint256 amount);
    event WithdrawalClaimed(address indexed user, uint256 amount);
    event RoomCreationFeeUpdated(uint256 oldFee, uint256 newFee);

    constructor(address _protocolWallet, address _usdcToken) Ownable(msg.sender) {
        require(_protocolWallet != address(0), "Invalid protocol wallet");
        require(_usdcToken != address(0), "Invalid USDC");

        protocolWallet = _protocolWallet;
        USDC = _usdcToken;

        // Casual Room: Seed 10 USDC, Creator max 50 USDC
        roomConfigs[0] = RoomConfig({
            seedAmount: 10e6,
            stepBps: 11500,
            refundBps: 8000,
            protocolRakeBps: 1200,      // 12%
            creatorRakeBps: 300,        // 3%
            creatorMaxReward: 50e6,     // $50 max
            timerDuration: 5 minutes
        });

        // Degen Room: Seed 25 USDC, Creator max 100 USDC
        roomConfigs[1] = RoomConfig({
            seedAmount: 25e6,
            stepBps: 12000,
            refundBps: 7000,
            protocolRakeBps: 1200,      // 12%
            creatorRakeBps: 300,        // 3%
            creatorMaxReward: 100e6,    // $100 max
            timerDuration: 5 minutes
        });

        // High Roller Room: Seed 100 USDC, Creator max 500 USDC
        roomConfigs[2] = RoomConfig({
            seedAmount: 100e6,
            stepBps: 11500,
            refundBps: 8000,
            protocolRakeBps: 1200,      // 12%
            creatorRakeBps: 300,        // 3%
            creatorMaxReward: 500e6,    // $500 max
            timerDuration: 5 minutes
        });
    }

    // ===== Admin Functions =====

    function setProtocolWallet(address _wallet) external onlyOwner {
        require(_wallet != address(0), "Invalid wallet");
        protocolWallet = _wallet;
    }

    function setRoomCreationFee(uint256 _fee) external onlyOwner {
        require(_fee <= 10e6, "Fee too high"); // Max 10 USDC
        emit RoomCreationFeeUpdated(roomCreationFee, _fee);
        roomCreationFee = _fee;
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    // ===== Core Functions =====

    /**
     * @notice Create a new game room
     * @param roomType 0 = Casual, 1 = Degen, 2 = High Roller
     * @return roomId The ID of the created room
     */
    function createRoom(uint8 roomType) external nonReentrant whenNotPaused returns (uint256) {
        if (roomType > 2) revert InvalidRoomType(roomType);

        RoomConfig memory config = roomConfigs[roomType];
        uint256 roomId = roomCounter++;

        // Total required: seed + creation fee
        uint256 totalRequired = config.seedAmount + roomCreationFee;
        
        if (IERC20(USDC).allowance(msg.sender, address(this)) < totalRequired) {
            revert InsufficientAllowance();
        }
        
        // Transfer seed to contract
        IERC20(USDC).safeTransferFrom(msg.sender, address(this), config.seedAmount);
        
        // Transfer creation fee directly to protocol wallet
        if (roomCreationFee > 0) {
            IERC20(USDC).safeTransferFrom(msg.sender, protocolWallet, roomCreationFee);
        }

        rooms[roomId] = Room({
            roomType: roomType,
            token: USDC,
            creator: msg.sender,
            currentKing: address(0),
            currentBid: 0,
            expiryTime: 0,
            totalPot: config.seedAmount,
            createdTimestamp: block.timestamp,
            startTime: 0,
            state: RoomState.Created
        });

        emit RoomCreated(roomId, msg.sender, roomType, roomCreationFee);
        return roomId;
    }

    /**
     * @notice Cancel an unstarted room and recover full seed (creation fee already paid, non-refundable)
     * @param roomId The ID of the room to cancel
     */
    function cancelRoom(uint256 roomId) external nonReentrant {
        Room storage room = rooms[roomId];
        if (room.creator == address(0)) revert RoomNotFound(roomId);
        if (msg.sender != room.creator) revert Unauthorized(msg.sender);
        if (room.state != RoomState.Created) revert InvalidRoomState(roomId, room.state);

        if (block.timestamp < room.createdTimestamp + MIN_CANCEL_AGE) {
            revert CancelTooEarly(roomId);
        }

        room.state = RoomState.Cancelled;

        // Refund full seed (creation fee was already paid and is non-refundable)
        IERC20(room.token).safeTransfer(room.creator, room.totalPot);
        emit RoomCancelled(roomId, room.creator, room.totalPot);
    }

    /**
     * @notice Place a bid to become king
     * @param roomId The room to bid on
     * @param amount The bid amount
     * @dev Use Flashbots RPC (https://rpc.flashbots.net) for MEV protection
     */
    function placeBid(uint256 roomId, uint256 amount) external nonReentrant whenNotPaused {
        Room storage room = rooms[roomId];
        if (room.creator == address(0)) revert RoomNotFound(roomId);
        if (room.state != RoomState.Created && room.state != RoomState.Active) {
            revert InvalidRoomState(roomId, room.state);
        }
        if (msg.sender == room.creator) revert CreatorCannotPlay(roomId);
        
        RoomConfig memory config = roomConfigs[room.roomType];

        if (amount == 0) revert InvalidAmount();

        if (IERC20(room.token).allowance(msg.sender, address(this)) < amount) {
            revert InsufficientAllowance();
        }

        if (room.state == RoomState.Created) {
            // First bid - start the room
            if (amount < config.seedAmount) {
                revert InsufficientBid(amount, config.seedAmount);
            }

            IERC20(room.token).safeTransferFrom(msg.sender, address(this), amount);

            room.currentKing = msg.sender;
            room.currentBid = amount;
            room.totalPot += amount;
            room.state = RoomState.Active;
            room.startTime = block.timestamp;
            room.expiryTime = block.timestamp + config.timerDuration;

            emit RoomStarted(roomId, msg.sender, room.expiryTime);
            emit NewKing(roomId, msg.sender, amount, room.expiryTime);
        } else {
            // Subsequent bid - overtake current king
            if (block.timestamp >= room.expiryTime) revert RoomExpired(roomId);
            
            // Prevent bids that would extend beyond 48-hour hard cap
            if (block.timestamp + config.timerDuration > room.startTime + MAX_ROOM_DURATION) {
                revert RoomExpired(roomId);
            }
            
            if (msg.sender == room.currentKing) revert Unauthorized(msg.sender);

            uint256 minBid = (room.currentBid * config.stepBps + BPS_DENOMINATOR - 1) /
                BPS_DENOMINATOR;

            if (amount < minBid) revert InsufficientBid(amount, minBid);

            address oldKing = room.currentKing;
            uint256 oldBid = room.currentBid;

            uint256 refund = (oldBid * config.refundBps) / BPS_DENOMINATOR;
            uint256 loss;
            unchecked {
                loss = oldBid - refund;
            }

            // Calculate new expiry time with 48-hour hard cap
            uint256 newExpiry = block.timestamp + config.timerDuration;
            uint256 hardCap = room.startTime + MAX_ROOM_DURATION;
            
            // Effects
            room.currentKing = msg.sender;
            room.currentBid = amount;
            room.totalPot = room.totalPot + amount - refund;
            room.expiryTime = newExpiry < hardCap ? newExpiry : hardCap;

            // Interactions
            IERC20(room.token).safeTransferFrom(msg.sender, address(this), amount);
            pendingWithdrawals[oldKing] += refund;

            emit KingDethroned(roomId, oldKing, msg.sender, refund, loss);
            emit NewKing(roomId, msg.sender, amount, room.expiryTime);
            emit WithdrawalQueued(roomId, oldKing, refund);
        }
    }

    /**
     * @notice Finalize a completed game and distribute rewards
     * @param roomId The room to finalize
     */
    function finalize(uint256 roomId) external nonReentrant {
        Room storage room = rooms[roomId];
        if (room.creator == address(0)) revert RoomNotFound(roomId);
        if (room.state != RoomState.Active) revert InvalidRoomState(roomId, room.state);
        if (block.timestamp < room.expiryTime) revert RoomNotExpired(roomId);

        uint256 timeSinceExpiry = block.timestamp - room.expiryTime;

        if (timeSinceExpiry < FINALIZE_GRACE_PERIOD) {
            if (msg.sender != room.currentKing) revert Unauthorized(msg.sender);
        }

        room.state = RoomState.Finalized;

        RoomConfig memory config = roomConfigs[room.roomType];

        uint256 protocolShare = (room.totalPot * config.protocolRakeBps) / BPS_DENOMINATOR;

        uint256 creatorShare = (room.totalPot * config.creatorRakeBps) / BPS_DENOMINATOR;
        if (creatorShare > config.creatorMaxReward) {
            creatorShare = config.creatorMaxReward;
        }

        uint256 finalizerReward = 0;
        if (timeSinceExpiry >= FINALIZE_GRACE_PERIOD && msg.sender != room.currentKing) {
            finalizerReward = (room.totalPot * FINALIZER_REWARD_BPS) / BPS_DENOMINATOR;
        }

        uint256 payout;
        unchecked {
            payout = room.totalPot - protocolShare - creatorShare - finalizerReward;
        }

        IERC20(room.token).safeTransfer(room.currentKing, payout);

        if (finalizerReward > 0) {
            IERC20(room.token).safeTransfer(msg.sender, finalizerReward);
        }

        IERC20(room.token).safeTransfer(protocolWallet, protocolShare);
        IERC20(room.token).safeTransfer(room.creator, creatorShare);

        emit RoomFinalized(roomId, room.currentKing, payout, msg.sender, finalizerReward);
    }

    /**
     * @notice Withdraw pending refunds (pull payment pattern)
     */
    function withdraw() external nonReentrant {
        uint256 amount = pendingWithdrawals[msg.sender];
        if (amount == 0) revert NothingToWithdraw();

        pendingWithdrawals[msg.sender] = 0;

        IERC20(USDC).safeTransfer(msg.sender, amount);
        emit WithdrawalClaimed(msg.sender, amount);
    }

    // ===== View Functions =====

    function getRoom(uint256 roomId) external view returns (Room memory) {
        Room memory room = rooms[roomId];
        if (room.creator == address(0)) revert RoomNotFound(roomId);
        return room;
    }

    function getMinNextBid(uint256 roomId) external view returns (uint256) {
        Room memory room = rooms[roomId];
        if (room.creator == address(0)) revert RoomNotFound(roomId);

        RoomConfig memory config = roomConfigs[room.roomType];

        if (room.state == RoomState.Created) return config.seedAmount;

        return (room.currentBid * config.stepBps + BPS_DENOMINATOR - 1) / BPS_DENOMINATOR;
    }

    function canFinalize(uint256 roomId, address caller) external view returns (bool) {
        Room memory room = rooms[roomId];
        if (room.creator == address(0)) return false;
        if (room.state != RoomState.Active) return false;
        if (block.timestamp < room.expiryTime) return false;

        uint256 timeSinceExpiry = block.timestamp - room.expiryTime;
        if (timeSinceExpiry < FINALIZE_GRACE_PERIOD) {
            return caller == room.currentKing;
        }
        return true;
    }

    function getTimeRemaining(uint256 roomId) external view returns (uint256) {
        Room memory room = rooms[roomId];
        if (room.creator == address(0)) return 0;
        if (room.state != RoomState.Active) return 0;
        if (block.timestamp >= room.expiryTime) return 0;
        return room.expiryTime - block.timestamp;
    }

    function getPendingWithdrawal(address user) external view returns (uint256) {
        return pendingWithdrawals[user];
    }

    function isValidRoom(uint256 roomId) external view returns (bool) {
        return roomId < roomCounter && rooms[roomId].creator != address(0);
    }

    function getRoomConfig(uint8 roomType) external view returns (RoomConfig memory) {
        if (roomType > 2) revert InvalidRoomType(roomType);
        return roomConfigs[roomType];
    }

    function getRoomState(uint256 roomId) external view returns (RoomState) {
        Room memory room = rooms[roomId];
        if (room.creator == address(0)) revert RoomNotFound(roomId);
        return room.state;
    }
}
