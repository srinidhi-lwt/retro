-- Up Migration
ALTER TABLE boards
  DROP CONSTRAINT boards_duration_min_check,
  ADD CONSTRAINT boards_duration_min_check CHECK (duration_min IN (10, 20, 30, 40, 50, 60));

-- Down Migration
ALTER TABLE boards
  DROP CONSTRAINT boards_duration_min_check,
  ADD CONSTRAINT boards_duration_min_check CHECK (duration_min IN (30, 40));
