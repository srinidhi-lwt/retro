-- Up Migration
CREATE TABLE votes (
  card_id INTEGER NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id),
  value SMALLINT NOT NULL CHECK (value IN (1, -1)), -- up or down
  comment TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (card_id, user_id), -- one vote per user per card
  CHECK (value = 1 OR TRIM(comment) <> '') -- a downvote needs a comment
);

-- Down Migration
DROP TABLE votes;
