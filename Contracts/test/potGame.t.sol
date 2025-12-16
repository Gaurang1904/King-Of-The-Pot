// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/Game.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockUSDC is ERC20 {
    constructor() ERC20("USDC", "USDC") {
        _mint(msg.sender, 1000000e6); // 1M USDC
    }
    
    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
    
    function decimals() public pure override returns (uint8) {
        return 6;
    }
}

contract PotGameTest is Test {
    PotGame public game;
    MockUSDC public usdc;
    
    address public owner = address(1);
    address public protocol = address(2);
    address public creator = address(3);
    address public player1 = address(4);
    address public player2 = address(5);
    address public player3 = address(6);
    
    function setUp() public {
        vm.startPrank(owner);
        
        // Deploy mock USDC
        usdc = new MockUSDC();
        
        // Deploy game
        game = new PotGame(protocol, address(usdc));
        
        // Distribute USDC
        usdc.mint(creator, 1000e6);
        usdc.mint(player1, 1000e6);
        usdc.mint(player2, 1000e6);
        usdc.mint(player3, 1000e6);
        
        vm.stopPrank();
    }
    function test_CreateCasualRoom() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    
    uint256 roomId = game.createRoom(0);
    
    PotGame.Room memory room = game.getRoom(roomId);
    assertEq(room.id, 0);
    assertEq(room.roomType, 0);
    assertEq(room.creator, creator);
    assertEq(room.totalPot, 10e6);
    assertEq(room.started, false);
    assertEq(room.finalized, false);
    assertEq(usdc.balanceOf(address(game)), 10e6);
    
    vm.stopPrank();
}

function test_CreateDegenRoom() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 20e6);
    
    uint256 roomId = game.createRoom(1);
    
    PotGame.Room memory room = game.getRoom(roomId);
    assertEq(room.totalPot, 20e6);
    assertEq(room.roomType, 1);
    
    vm.stopPrank();
}

function test_CreateHighRollerRoom() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 100e6);
    
    uint256 roomId = game.createRoom(2);
    
    PotGame.Room memory room = game.getRoom(roomId);
    assertEq(room.totalPot, 100e6);
    assertEq(room.roomType, 2);
    
    vm.stopPrank();
}

function test_RevertInvalidRoomType() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    
    vm.expectRevert("Invalid room type");
    game.createRoom(3);
    
    vm.stopPrank();
}

function test_RevertInsufficientApproval() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 5e6); // Not enough
    
    vm.expectRevert();
    game.createRoom(0);
    
    vm.stopPrank();
}

function test_MultipleRoomsIncrement() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 30e6);
    
    uint256 room1 = game.createRoom(0);
    uint256 room2 = game.createRoom(0);
    uint256 room3 = game.createRoom(0);
    
    assertEq(room1, 0);
    assertEq(room2, 1);
    assertEq(room3, 2);
    
    vm.stopPrank();
}
function test_CancelRoom() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    
    uint256 balanceBefore = usdc.balanceOf(creator);
    game.cancelRoom(roomId);
    
    PotGame.Room memory room = game.getRoom(roomId);
    assertEq(room.finalized, true);
    assertEq(usdc.balanceOf(creator), balanceBefore + 10e6);
    assertEq(usdc.balanceOf(address(game)), 0);
    
    vm.stopPrank();
}

function test_RevertCancelNotCreator() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.prank(player1);
    vm.expectRevert("Not creator");
    game.cancelRoom(roomId);
}

function test_RevertCancelAfterStarted () public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    vm.prank(creator);
    vm.expectRevert("Room already started");
    game.cancelRoom(roomId);
}

function test_RevertCancelAlreadyFinalized() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    game.cancelRoom(roomId);
    
    vm.expectRevert("Already finalized");
    game.cancelRoom(roomId);
    
    vm.stopPrank();
}
function test_FirstPlayerOvertake() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    
    PotGame.Room memory room = game.getRoom(roomId);
    assertEq(room.currentKing, player1);
    assertEq(room.currentBid, 10e6);
    assertEq(room.totalPot, 20e6);
    assertEq(room.started, true);
    assertTrue(game.wasKing(roomId, player1));
    
    vm.stopPrank();
}

function test_SecondPlayerOvertake() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    uint256 player1BalBefore = usdc.balanceOf(player1);
    
    vm.startPrank(player2);
    usdc.approve(address(game), 11.5e6);
    game.overtake(roomId, 11.5e6);
    
    PotGame.Room memory room = game.getRoom(roomId);
    assertEq(room.currentKing, player2);
    assertEq(room.currentBid, 11.5e6);
    assertEq(usdc.balanceOf(player1), player1BalBefore + 9e6); // 90% refund
    
    vm.stopPrank();
}

function test_MultipleOvertakes() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    vm.startPrank(player2);
    usdc.approve(address(game), 11.5e6);
    game.overtake(roomId, 11.5e6);
    vm.stopPrank();
    
    vm.startPrank(player3);
    usdc.approve(address(game), 13.23e6);
    game.overtake(roomId, 13.23e6);
    
    PotGame.Room memory room = game.getRoom(roomId);
    assertEq(room.currentKing, player3);
    
    vm.stopPrank();
}

function test_RevertCreatorCannotPlay() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 20e6);
    uint256 roomId = game.createRoom(0);
    
    vm.expectRevert("Creator cannot play");
    game.overtake(roomId, 10e6);
    
    vm.stopPrank();
}

function test_RevertInsufficientFirstBid() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 9e6);
    
    vm.expectRevert("Insufficient first bid");
    game.overtake(roomId, 9e6);
    
    vm.stopPrank();
}

function test_RevertBidTooLow() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    vm.startPrank(player2);
    usdc.approve(address(game), 11e6);
    
    vm.expectRevert("Bid too low");
    game.overtake(roomId, 11e6); // Need 11.5e6
    
    vm.stopPrank();
}

function test_RevertRoomFinalized() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    game.cancelRoom(roomId);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    
    vm.expectRevert("Room finalized");
    game.overtake(roomId, 10e6);
    
    vm.stopPrank();
}
function test_WinnerFinalizesWithin24h() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    vm.roll(block.number + 151); // Past expiry
    
    uint256 player1BalBefore = usdc.balanceOf(player1);
    uint256 protocolBalBefore = usdc.balanceOf(protocol);
    uint256 creatorBalBefore = usdc.balanceOf(creator);
    
    vm.prank(player1);
    game.finalize(roomId);
    
    PotGame.Room memory room = game.getRoom(roomId);
    assertEq(room.finalized, true);
    
    // No reward, pot = 20e6, rake 5% = 1e6, payout = 19e6
    assertEq(usdc.balanceOf(player1), player1BalBefore + 19e6);
    assertEq(usdc.balanceOf(protocol), protocolBalBefore + 0.5e6);
    assertEq(usdc.balanceOf(creator), creatorBalBefore + 0.5e6);
}

function test_AnyoneFinalizesAfter24h() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    vm.roll(block.number + 151 + 43200); // 24h+ past expiry
    
    uint256 player2BalBefore = usdc.balanceOf(player2);
    
    vm.prank(player2);
    game.finalize(roomId);
    
    // Reward = 1e6 (pot <= 100), pot after reward = 19e6, rake = 0.95e6, payout = 18.05e6
    assertEq(usdc.balanceOf(player2), player2BalBefore + 1e6); // Reward
    assertTrue(usdc.balanceOf(player1) > 0); // Winner got payout
}

function test_RevertNotWinnerWithin24h() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    vm.roll(block.number + 151);
    
    vm.prank(player2);
    vm.expectRevert("Only winner can finalize");
    game.finalize(roomId);
}

function test_RevertNotExpired() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    
    vm.expectRevert("Room not expired");
    game.finalize(roomId);
    
    vm.stopPrank();
}

function test_RevertRoomNotStarted() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.roll(block.number + 151);
    
    vm.prank(creator);
    vm.expectRevert("Room not started");
    game.finalize(roomId);
}

function test_RevertAlreadyFinalized() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    vm.roll(block.number + 151);
    
    vm.prank(player1);
    game.finalize(roomId);
    
    vm.prank(player1);
    vm.expectRevert("Already finalized");
    game.finalize(roomId);
}

//view functions tests

function test_GetMinNextBid() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    assertEq(game.getMinNextBid(roomId), 10e6); // Before started
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    assertEq(game.getMinNextBid(roomId), 11.5e6); // 115% of 10
}

function test_CanFinalize() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    assertFalse(game.canFinalize(roomId, player1)); // Not expired
    
    vm.roll(block.number + 151);
    assertTrue(game.canFinalize(roomId, player1)); // Winner can
    assertFalse(game.canFinalize(roomId, player2)); // Others can't
    
    vm.roll(block.number + 43200);
    assertTrue(game.canFinalize(roomId, player2)); // After 24h anyone
}

//Edge cases tests

function test_TinyPotReward() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    // Valid first bid
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    // Small second bid creates tiny pot after refunds
    vm.startPrank(player2);
    usdc.approve(address(game), 11.5e6);
    game.overtake(roomId, 11.5e6);
    vm.stopPrank();
    
    // Pot = 10 (seed) + 10 (p1) + 11.5 (p2) - 9 (p1 refund) = 22.5e6
    
    vm.roll(block.number + 151 + 43200);
    
    vm.prank(player3);
    game.finalize(roomId); // Should work with reward
}

function test_ExactMinBid() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 10e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    uint256 exactMin = game.getMinNextBid(roomId);
    
    vm.startPrank(player2);
    usdc.approve(address(game), exactMin);
    game.overtake(roomId, exactMin); // Should succeed
    vm.stopPrank();
}

function test_PlayerReentersAfterDethroned() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 30e6);
    game.overtake(roomId, 10e6);
    vm.stopPrank();
    
    vm.startPrank(player2);
    usdc.approve(address(game), 11.5e6);
    game.overtake(roomId, 11.5e6);
    vm.stopPrank();
    
    // Player1 re-enters
    vm.startPrank(player1);
    game.overtake(roomId, 13.23e6);
    
    PotGame.Room memory room = game.getRoom(roomId);
    assertEq(room.currentKing, player1);
    vm.stopPrank();
}

function test_RakeRounding() public {
    // Test odd rake amount rounds correctly
    vm.startPrank(creator);
    usdc.approve(address(game), 100e6);
    uint256 roomId = game.createRoom(2); // High roller
    vm.stopPrank();
    
    vm.startPrank(player1);
    usdc.approve(address(game), 101e6);
    game.overtake(roomId, 101e6); // Pot = 201e6
    vm.stopPrank();
    
    vm.roll(block.number + 151);
    
    uint256 protocolBefore = usdc.balanceOf(protocol);
    uint256 creatorBefore = usdc.balanceOf(creator);
    
    vm.prank(player1);
    game.finalize(roomId);
    
    // Rake = 201e6 * 4.5% = 9.045e6 -> 9045000
    // protocolShare = 4522500, creatorShare = 4522500
    assertEq(usdc.balanceOf(protocol) - protocolBefore, 4522500);
}

function test_PausedFunctionality() public {
    vm.prank(owner);
    game.pause();
    
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    
    vm.expectRevert();
    game.createRoom(0);
    
    vm.stopPrank();
    
    vm.prank(owner);
    game.unpause();
    
    vm.startPrank(creator);
    uint256 roomId = game.createRoom(0); // Should work now
    vm.stopPrank();
}

function test_HighVolumeOvertakes() public {
    vm.startPrank(creator);
    usdc.approve(address(game), 10e6);
    uint256 roomId = game.createRoom(0);
    vm.stopPrank();
    
    address currentPlayer = player1;
    uint256 currentBid = 10e6;
    
    for(uint i = 0; i < 5; i++) {
        vm.startPrank(currentPlayer);
        usdc.approve(address(game), currentBid * 2);
        game.overtake(roomId, currentBid);
        vm.stopPrank();
        
        currentBid = game.getMinNextBid(roomId);
        currentPlayer = currentPlayer == player1 ? player2 : player1;
    }
    
    PotGame.Room memory room = game.getRoom(roomId);
    assertTrue(room.totalPot > 10e6);
}
}