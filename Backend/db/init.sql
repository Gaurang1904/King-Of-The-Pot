CREATE TABLE IF NOT EXISTS rooms (
    id              BIGSERIAL PRIMARY KEY,
    creator         VARCHAR(42) NOT NULL,
    room_type       SMALLINT NOT NULL,
    current_king    VARCHAR(42),
    current_bid     BIGINT NOT NULL DEFAULT 0,
    total_pot       BIGINT NOT NULL DEFAULT 0,
    finalized       BOOLEAN NOT NULL DEFAULT FALSE,
    started         BOOLEAN NOT NULL DEFAULT FALSE,
    created_block   BIGINT NOT NULL,
    winner          VARCHAR(42),
    payout          BIGINT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS participants (
    room_id     BIGINT NOT NULL,
    address     VARCHAR(42) NOT NULL,
    PRIMARY KEY (room_id, address),
    CONSTRAINT fk_room
        FOREIGN KEY (room_id)
        REFERENCES rooms(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bids (
  id SERIAL PRIMARY KEY,
  room_id TEXT NOT NULL,
  player TEXT NOT NULL,
  amount BIGINT NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bids_player ON bids(player);
CREATE INDEX IF NOT EXISTS idx_bids_room ON bids(room_id);

CREATE TABLE IF NOT EXISTS dethronements (
  id SERIAL PRIMARY KEY,
  room_id TEXT NOT NULL,
  player TEXT NOT NULL,
  refund BIGINT NOT NULL,
  loss BIGINT NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dethronements_player ON dethronements(player);
CREATE INDEX IF NOT EXISTS idx_dethronements_room ON dethronements(room_id);
