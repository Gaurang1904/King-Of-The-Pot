# King of the Pot - Timeout-Based Jackpot Game

## Overview
On-chain PvP game where players compete to be the last "King" when the timer expires. Built on Base chain using USDC.

## Game Mechanics

### Core Concept
- Creator seeds a pot with USDC
- Players overtake by bidding higher amounts
- Each overtake resets the timer
- Last king when timer expires wins the pot

### Room Types
| Type | Seed | Step | Refund | Rake | Timer |
|------|------|------|--------|------|-------|
| Casual | 10 USDC | +15% | 90% | 5% | 5 min |
| Degen | 20 USDC | +20% | 75% | 5% | 3 min |
| High Roller | 100 USDC | +15% | 80% | 4.5% | 5 min |

### Key Rules
- First player bids ≥ seed amount
- Subsequent bids must be ≥ currentBid × step%
- Dethroned kings receive refund% back, rest stays in pot
- Timer resets to full window on each overtake
- Creator cannot play in own room

### Finalization
- **0-24h after expiry**: Only winner can finalize (no reward)
- **24h+ after expiry**: Anyone can finalize (gets 0.5-1 USDC reward)

## Technical Stack

### Smart Contract
- Solidity ^0.8.20
- OpenZeppelin: ERC20, ReentrancyGuard, Ownable, Pausable
- Deployed on Base (2s blocks)
- Single contract handles all rooms

### Key Features
- CEI pattern for reentrancy safety
- Basis points for precise percentages
- Immutable USDC token
- Emergency pause functionality

### Testing
- Foundry test suite
- Full coverage: create, cancel, overtake, finalize
- Edge cases: tiny pots, rounding, re-entry, pause

## Repository Structure
```
Contracts/
├── src/
│   └── Game.sol
├── test/
│   └── potGame.t.sol
├── foundry.toml
└── .gitignore
```

## Deployment

### Prerequisites
- Foundry installed
- Base RPC URL
- Deployer private key
- USDC address: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`

### Deploy
```bash
forge create src/Game.sol:PotGame \
  --rpc-url $BASE_RPC \
  --private-key $PRIVATE_KEY \
  --constructor-args <PROTOCOL_WALLET> <USDC_ADDRESS>
```

## Testing
```bash
# Run all tests
forge test -vv

# Specific test
forge test --match-test test_CreateCasualRoom -vvv

# Gas report
forge test --gas-report
```

## Security
- Audited for reentrancy, underflow, CEI violations
- nonReentrant on all state-changing functions
- Partial refunds prevent total loss
- 24h fallback ensures payout execution

## Economics
- Protocol earns 50% of rake
- Creator earns 50% of rake
- All funds locked in contract until finalization
- Zero-sum game minus rake

## Future Enhancements
- Multi-token support
- Dynamic room parameters
- Leaderboard system
- Mobile app integration

## License
SPDX-License-Identifier: MIT
