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
