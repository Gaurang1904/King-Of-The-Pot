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
- Docker + Docker Compose (for local infra)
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

### 2. Setup Backend (Docker)
```bash
cd Backend
npm install
```

Create `.env` in `Backend/`:
```
CONTRACT_ADDRESS=0x...
BASE_RPC_WSS=wss://base-sepolia.g.alchemy.com/v2/69LVUd8QTexYUij-clrx1
DB_HOST=postgres
DB_PORT=5432
DB_NAME=king_of_pot
DB_USER=abhinav
DB_PASSWORD=...
REDIS_URL=redis://redis:6379
PORT=3000
```

Start the stack:
```bash
docker compose up --build
```

Postgres tables are created from `Backend/db/init.sql` on first boot.
If the Postgres volume already exists, re-run the SQL:
```bash
docker compose exec postgres psql -U abhinav -d king_of_pot -f /docker-entrypoint-initdb.d/init.sql
```

Check tables inside the container:
```bash
docker compose exec postgres psql -U abhinav -d king_of_pot
\dt
```

### 3. Setup Backend (Local, no Docker)
```bash
cd Backend
npm install

# Create .env (local services)
CONTRACT_ADDRESS=0x...
BASE_RPC_WSS=wss://base-sepolia.g.alchemy.com/v2/69LVUd8QTexYUij-clrx1
DB_HOST=localhost
DB_PORT=5432
DB_NAME=king_of_pot
DB_USER=postgres
DB_PASSWORD=...
REDIS_URL=redis://localhost:6379
PORT=3000

# Create DB tables locally
psql -U postgres -d king_of_pot < Backend/db/init.sql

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

c1-
p1-f4737ebad7b9ba92fcd202165f218960be68d1df2017b34d297713c93e67d571
p2-a837e5817effd9dc7ef57a808ce831dacd8daf0b166c41bde089a26bc4a3a0f8

TRUNCATE TABLE 
    king_dethroned_events,
    new_king_events,
    room_cancelled_events,
    room_created_events,
    room_creation_fee_updated_events,
    room_finalized_events,
    room_started_events,
    withdrawal_claimed_events,
    withdrawal_queued_events
CASCADE;