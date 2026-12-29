-- Up Migration
CREATE TABLE board_columns (
  id SERIAL PRIMARY KEY,
  board_id INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  position INTEGER NOT NULL, -- 1, 2, 3 from left to right
  UNIQUE (board_id, position)
);

-- Down Migration
DROP TABLE board_columns;
