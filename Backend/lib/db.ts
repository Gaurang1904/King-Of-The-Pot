import { Pool } from "pg";

export const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || "king_of_pot",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
});

/* ---------------- EVENT TABLES ONLY ---------------- */

export async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS room_created_events (
      tx_hash TEXT PRIMARY KEY,
      block_number BIGINT NOT NULL,
      room_id BIGINT NOT NULL,
      creator VARCHAR(42) NOT NULL,
      room_type SMALLINT NOT NULL,
      creation_fee NUMERIC(78,0) NOT NULL,
      timestamp BIGINT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS new_king_events (
      tx_hash TEXT PRIMARY KEY,
      block_number BIGINT NOT NULL,
      room_id BIGINT NOT NULL,
      king VARCHAR(42) NOT NULL,
      bid NUMERIC(78,0) NOT NULL,
      expiry_time BIGINT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS king_dethroned_events (
      tx_hash TEXT PRIMARY KEY,
      block_number BIGINT NOT NULL,
      room_id BIGINT NOT NULL,
      old_king VARCHAR(42) NOT NULL,
      new_king VARCHAR(42) NOT NULL,
      refund NUMERIC(78,0) NOT NULL,
      loss NUMERIC(78,0) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS room_finalized_events (
      tx_hash TEXT PRIMARY KEY,
      block_number BIGINT NOT NULL,
      room_id BIGINT NOT NULL,
      winner VARCHAR(42) NOT NULL,
      payout NUMERIC(78,0) NOT NULL,
      finalizer VARCHAR(42) NOT NULL,
      finalizer_reward NUMERIC(78,0) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS withdrawal_queued_events (
      tx_hash TEXT PRIMARY KEY,
      block_number BIGINT NOT NULL,
      room_id BIGINT NOT NULL,
      user_address VARCHAR(42) NOT NULL,
      amount NUMERIC(78,0) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS withdrawal_claimed_events (
      tx_hash TEXT PRIMARY KEY,
      block_number BIGINT NOT NULL,
      timestamp TIMESTAMP DEFAULT NOW()
    );
    
    CREATE INDEX IF NOT EXISTS idx_king_changes_room ON king_changes(room_id);
  `);
  console.log('Database initialized');
}

export interface RoomConfig {
  seedAmount: string;
  stepBps: number;
  refundBps: number;
  rakeBps: number;
  timerBlocks: number;
}

export const roomConfigs: RoomConfig[] = [
  { seedAmount: '10000000', stepBps: 11500, refundBps: 9000, rakeBps: 500, timerBlocks: 150 },
  { seedAmount: '20000000', stepBps: 12000, refundBps: 7500, rakeBps: 500, timerBlocks: 90 },
  { seedAmount: '100000000', stepBps: 11500, refundBps: 8000, rakeBps: 450, timerBlocks: 150 },
];

pool.connect((err, client, release) => {
  if (err) {
    console.error("Postgres connection error:", err.stack);
  } else {
    console.log("Postgres connected");
    release();
  }
});
