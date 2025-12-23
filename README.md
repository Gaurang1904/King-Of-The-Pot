# King of the Pot - Timeout-Based Jackpot Game

## Overview
On-chain PvP game where players compete to be the last "King" when timer expires. Built on Base chain using USDC.

## Game Mechanics

### Core Concept
- Creator seeds pot with USDC
- Players overtake by bidding higher amounts
- Each overtake resets timer
- Last king when timer expires wins pot

### Room Types
| Type | Seed | Step | Refund | Rake | Timer |
|------|------|------|--------|------|-------|
| Casual | 10 USDC | +15% | 90% | 5% | 5 min |
| Degen | 20 USDC | +20% | 75% | 5% | 3 min |
| High Roller | 100 USDC | +15% | 80% | 4.5% | 5 min |

### Key Rules
- First player bids ≥ seed amount
- Subsequent bids ≥ currentBid × step%
- Dethroned kings receive refund%, rest stays in pot
- Timer resets on each overtake
- Creator cannot play in own room
- Creator can cancel before first player joins

### Finalization
- **0-24h**: Only winner can finalize (no reward)
- **24h+**: Anyone can finalize (0.5-1 USDC reward)

## Technical Stack

### Smart Contract
- **Solidity**: ^0.8.20
- **OpenZeppelin**: ERC20, ReentrancyGuard, Ownable, Pausable
- **Network**: Base Sepolia (testnet) / Base (mainnet)
- **Block time**: 2s
- Single contract manages all rooms

**Security:**
- CEI pattern
- Basis points for precision
- Emergency pause
- Full test coverage

### Backend
- **Indexer**: Viem (event listening)
- **Cache**: Redis (active rooms)
- **Database**: PostgreSQL (finalized rooms, history)
- **API**: Express + Socket.io
- **Real-time**: WebSocket updates

**Architecture:**
```
Contract Events → Indexer → Redis (active) + Postgres (finalized) → API → Frontend
```

## Repository Structure
```
King-Of-The-Pot/
├── Contracts/
│   ├── src/
│   │   ├── Game.sol
│   │   └── MockUSDC.sol
│   ├── test/
│   │   └── potGame.t.sol
│   └── script/
│       └── Deploy.s.sol
└── Backend/
    ├── indexer/
    │   ├── index.ts
    │   └── handlers/
    ├── api/
    │   └── server.ts
    └── lib/
        ├── db.ts
        └── redis.ts
```

## Deployment

### Prerequisites
- Foundry
- PostgreSQL
- Redis
- Alchemy API key

### 1. Deploy Contracts
```bash
cd Contracts
source .env
forge script script/Deploy.s.sol:DeployScript \
  --rpc-url $BASE_SEPOLIA_RPC \
  --broadcast \
  --verify
```

Deploys: MockUSDC + PotGame

### 2. Setup Backend
```bash
cd Backend
npm install

# Create .env
CONTRACT_ADDRESS=0x...
BASE_RPC_WSS=wss://base-sepolia.g.alchemy.com/v2/69LVUd8QTexYUij-clrx1
DB_HOST=localhost
DB_PORT=5432
DB_NAME=king_of_pot
DB_USER=postgres
DB_PASSWORD=...
REDIS_URL=redis://localhost:6379
PORT=3000

# Create DB tables
psql -U postgres -d king_of_pot < schema.sql

# Start
npm run dev
```

## Testing

### Contracts
```bash
forge test -vv
forge test --match-test test_CreateCasualRoom -vvv
forge test --gas-report
```

### Backend
```bash
# Test API
curl http://localhost:3000/rooms/active
curl http://localhost:3000/health
```

## API Endpoints

**Rooms:**
- `GET /rooms/active` - Active rooms
- `GET /rooms/:id` - Room details
- `GET /rooms/:id/min-bid` - Calculate next bid
- `GET /rooms/finalized` - Completed rooms

**WebSocket:**
- Subscribe: `socket.emit('subscribe', roomId)`
- Updates: `socket.on('update', data)`

## Economics
- Protocol: 50% of rake
- Creator: 50% of rake
- Dethroned players: lose (100-refund)%
- Winner: totalPot - rake

## Contract Addresses

**Base Sepolia:**
- MockUSDC: `0xccE515D980342D4fC62f8601721E495ba637C395`
- PotGame: `0x65953B9F387A26E942847C8e6399Df2F839f2312`

## License
MIT





PLAYER1_WALLET=0x59b20312c9fc911617dbdf7c4fbb25954a90610c
PLAEYER2_WALLET=0x295ca44d0bc9801bba12ee25256841b0560e602a

CREATOR1_WALLET=0x413e876d7033d3c63b8d3dd39683eb74b48e7a6c

PLAEYER1_PRIVATE_KEY=f4737ebad7b9ba92fcd202165f218960be68d1df2017b34d297713c93e67d571
PLAEYER2_PRIVATE_KEY=a837e5817effd9dc7ef57a808ce831dacd8daf0b166c41bde089a26bc4a3a0f8

CREATOR1_PRIVATE_KEY=e495dc9dbce9eaea8cbef257ccd49cebae2a42028a9e390ee777d991fd36dd66
PROTOCOL_WALLET=0x5f2a8eea2b373d0f1699b7ae3264ee81809c9eca
