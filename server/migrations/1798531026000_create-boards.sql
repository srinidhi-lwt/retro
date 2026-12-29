-- Up Migration
CREATE TABLE boards (
  id SERIAL PRIMARY KEY,
  creator_id INTEGER NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  link_code TEXT UNIQUE NOT NULL, -- the secret part of the link
  domain TEXT NOT NULL, -- such as acme.com
  duration_min INTEGER NOT NULL CHECK (duration_min IN (30, 40)),
  ends_at TIMESTAMPTZ, -- empty until Start is clicked
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Down Migration
DROP TABLE boards;
