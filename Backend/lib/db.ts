import { Pool } from "pg";

export const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || "king_of_pot",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
});

export async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS rooms (
      id BIGINT PRIMARY KEY,
      creator VARCHAR(42) NOT NULL,
      room_type SMALLINT NOT NULL,
      current_king VARCHAR(42),
      current_bid NUMERIC(78,0),
      expiry_block BIGINT,
      total_pot NUMERIC(78,0),
      finalized BOOLEAN DEFAULT FALSE,
      started BOOLEAN DEFAULT FALSE,
      created_block BIGINT NOT NULL,
      winner VARCHAR(42),
      payout NUMERIC(78,0),
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
    
    CREATE INDEX IF NOT EXISTS idx_rooms_active ON rooms(finalized, expiry_block) WHERE NOT finalized;
    CREATE INDEX IF NOT EXISTS idx_rooms_creator ON rooms(creator);
    
    CREATE TABLE IF NOT EXISTS participants (
      room_id BIGINT NOT NULL,
      address VARCHAR(42) NOT NULL,
      times_king INT DEFAULT 0,
      total_bid NUMERIC(78,0) DEFAULT 0,
      total_refund NUMERIC(78,0) DEFAULT 0,
      PRIMARY KEY (room_id, address)
    );
    
    CREATE TABLE IF NOT EXISTS king_changes (
      id SERIAL PRIMARY KEY,
      room_id BIGINT NOT NULL,
      new_king VARCHAR(42) NOT NULL,
      old_king VARCHAR(42),
      bid NUMERIC(78,0) NOT NULL,
      refund NUMERIC(78,0),
      loss NUMERIC(78,0),
      block_number BIGINT NOT NULL,
      timestamp TIMESTAMP DEFAULT NOW()
    );
    
    CREATE INDEX IF NOT EXISTS idx_king_changes_room ON king_changes(room_id);
  `);
  console.log("Database initialized");
}

export interface RoomConfig {
  seedAmount: string;
  stepBps: number;
  refundBps: number;
  rakeBps: number;
  timerBlocks: number;
}

export const roomConfigs: RoomConfig[] = [
  {
    seedAmount: "10000000",
    stepBps: 11500,
    refundBps: 9000,
    rakeBps: 500,
    timerBlocks: 150,
  },
  {
    seedAmount: "20000000",
    stepBps: 12000,
    refundBps: 7500,
    rakeBps: 500,
    timerBlocks: 90,
  },
  {
    seedAmount: "100000000",
    stepBps: 11500,
    refundBps: 8000,
    rakeBps: 450,
    timerBlocks: 150,
  },
];

pool.connect((err, client, release) => {
  if (err) {
    console.error("Postgres connection error:", err.stack);
  } else {
    console.log("Postgres connected");
    release();
  }
});
