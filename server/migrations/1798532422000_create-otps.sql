-- Up Migration
CREATE TABLE otps (
  email TEXT PRIMARY KEY, -- one active code per email
  code_hash TEXT NOT NULL, -- never the real code
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 -- blocks guessing
);

-- Down Migration
DROP TABLE otps;
