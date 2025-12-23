// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/Game.sol";
import "../src/MockUSDC.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address protocolWallet = vm.envAddress("PROTOCOL_WALLET");
        
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy MockUSDC
        MockUSDC usdc = new MockUSDC();
        console.log("MockUSDC deployed to:", address(usdc));
        
        // Mint 1M USDC to deployer for testing
        usdc.mint(msg.sender, 1_000_000e6);
        
        // Deploy PotGame
        PotGame game = new PotGame(protocolWallet, address(usdc));
        console.log("PotGame deployed to:", address(game));
        
        vm.stopBroadcast();
    }
}