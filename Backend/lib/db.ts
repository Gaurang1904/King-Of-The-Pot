import { Pool } from 'pg';

export const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'king_of_pot',
  user: 'postgres',
  password: 'Gaurang123',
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
      user_address VARCHAR(42) NOT NULL,
      amount NUMERIC(78,0) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS room_creation_fee_updated_events (
      tx_hash TEXT PRIMARY KEY,
      block_number BIGINT NOT NULL,
      old_fee NUMERIC(78,0) NOT NULL,
      new_fee NUMERIC(78,0) NOT NULL
    );
  `);

  console.log('Event database initialized');
}

/* ---------------- CONNECTION CHECK ---------------- */

pool.connect((err, client, release) => {
  if (err) {
    console.error('Postgres connection error:', err.stack);
  } else {
    console.log('Postgres connected');
    release();
  }
});
