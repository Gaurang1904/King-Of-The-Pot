


CREATE TABLE IF NOT EXISTS room_created_events (
  room_id BIGINT NOT NULL,
  creator TEXT NOT NULL,
  room_type INTEGER NOT NULL,
  creation_fee NUMERIC NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  block_number BIGINT NOT NULL,
  block_time TIMESTAMP NOT NULL,
  PRIMARY KEY (tx_hash, log_index)
);

CREATE INDEX IF NOT EXISTS idx_room_created_block_number
  ON room_created_events (block_number DESC);
CREATE INDEX IF NOT EXISTS idx_room_created_creator
  ON room_created_events (lower(creator));
CREATE INDEX IF NOT EXISTS idx_room_created_room_id
  ON room_created_events (room_id);

CREATE TABLE IF NOT EXISTS room_started_events (
  room_id BIGINT NOT NULL,
  first_player TEXT NOT NULL,
  expiry_time BIGINT NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  block_number BIGINT NOT NULL,
  block_time TIMESTAMP NOT NULL,
  PRIMARY KEY (tx_hash, log_index)
);

CREATE INDEX IF NOT EXISTS idx_room_started_block_number
  ON room_started_events (block_number DESC);
CREATE INDEX IF NOT EXISTS idx_room_started_room_id
  ON room_started_events (room_id);

CREATE TABLE IF NOT EXISTS new_king_events (
  room_id BIGINT NOT NULL,
  king TEXT NOT NULL,
  bid_amount NUMERIC NOT NULL,
  expiry_time BIGINT NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  block_number BIGINT NOT NULL,
  block_time TIMESTAMP NOT NULL,
  PRIMARY KEY (tx_hash, log_index)
);

CREATE INDEX IF NOT EXISTS idx_new_king_block_number
  ON new_king_events (block_number DESC);
CREATE INDEX IF NOT EXISTS idx_new_king_room_id
  ON new_king_events (room_id);
CREATE INDEX IF NOT EXISTS idx_new_king_king
  ON new_king_events (lower(king));

CREATE TABLE IF NOT EXISTS king_dethroned_events (
  room_id BIGINT NOT NULL,
  old_king TEXT NOT NULL,
  new_king TEXT NOT NULL,
  refund NUMERIC NOT NULL,
  loss NUMERIC NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  block_number BIGINT NOT NULL,
  block_time TIMESTAMP NOT NULL,
  PRIMARY KEY (tx_hash, log_index)
);

CREATE INDEX IF NOT EXISTS idx_king_dethroned_block_number
  ON king_dethroned_events (block_number DESC);
CREATE INDEX IF NOT EXISTS idx_king_dethroned_room_id
  ON king_dethroned_events (room_id);
CREATE INDEX IF NOT EXISTS idx_king_dethroned_old_king
  ON king_dethroned_events (lower(old_king));

CREATE TABLE IF NOT EXISTS room_finalized_events (
  room_id BIGINT NOT NULL,
  winner TEXT NOT NULL,
  payout NUMERIC NOT NULL,
  finalizer TEXT NOT NULL,
  finalizer_reward NUMERIC NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  block_number BIGINT NOT NULL,
  block_time TIMESTAMP NOT NULL,
  PRIMARY KEY (tx_hash, log_index)
);

CREATE INDEX IF NOT EXISTS idx_room_finalized_block_number
  ON room_finalized_events (block_number DESC);
CREATE INDEX IF NOT EXISTS idx_room_finalized_room_id
  ON room_finalized_events (room_id);
CREATE INDEX IF NOT EXISTS idx_room_finalized_winner
  ON room_finalized_events (lower(winner));

CREATE TABLE IF NOT EXISTS room_cancelled_events (
  room_id BIGINT NOT NULL,
  creator TEXT NOT NULL,
  refund NUMERIC NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  block_number BIGINT NOT NULL,
  block_time TIMESTAMP NOT NULL,
  PRIMARY KEY (tx_hash, log_index)
);

CREATE INDEX IF NOT EXISTS idx_room_cancelled_block_number
  ON room_cancelled_events (block_number DESC);
CREATE INDEX IF NOT EXISTS idx_room_cancelled_creator
  ON room_cancelled_events (creator);
CREATE INDEX IF NOT EXISTS idx_room_cancelled_room_id
  ON room_cancelled_events (room_id);

CREATE TABLE IF NOT EXISTS room_creation_fee_updated_events (
  old_fee NUMERIC NOT NULL,
  new_fee NUMERIC NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  block_number BIGINT NOT NULL,
  block_time TIMESTAMP NOT NULL,
  PRIMARY KEY (tx_hash, log_index)
);

CREATE TABLE IF NOT EXISTS withdrawal_queued_events (
  room_id BIGINT NOT NULL,
  user_address TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  block_number BIGINT NOT NULL,
  block_time TIMESTAMP NOT NULL,
  PRIMARY KEY (tx_hash, log_index)
);

CREATE INDEX IF NOT EXISTS idx_withdrawal_queued_block_number
  ON withdrawal_queued_events (block_number DESC);
CREATE INDEX IF NOT EXISTS idx_withdrawal_queued_room_id
  ON withdrawal_queued_events (room_id);
CREATE INDEX IF NOT EXISTS idx_withdrawal_queued_user
  ON withdrawal_queued_events (lower(user_address));

CREATE TABLE IF NOT EXISTS withdrawal_claimed_events (
  user_address TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  block_number BIGINT NOT NULL,
  block_time TIMESTAMP NOT NULL,
  PRIMARY KEY (tx_hash, log_index)
);

CREATE INDEX IF NOT EXISTS idx_withdrawal_claimed_block_number
  ON withdrawal_claimed_events (block_number DESC);
CREATE INDEX IF NOT EXISTS idx_withdrawal_claimed_user
  ON withdrawal_claimed_events (lower(user_address));
