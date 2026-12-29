-- Up Migration
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY, -- never the real token
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

-- Down Migration
DROP TABLE sessions;
