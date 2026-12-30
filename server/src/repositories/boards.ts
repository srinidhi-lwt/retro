import { pool, transaction } from '../shared/db';

type Board = { id: number; name: string; domain: string; creatorId: number; creator: string; createdAt: Date; durationMin: number; endsAt: Date | null };
type NewBoard = { creatorId: number; name: string; linkCode: string; domain: string; minutes: number };

export const createBoard = ({ creatorId, name, linkCode, domain, minutes }: NewBoard) =>
  transaction(async (db) => { // the board and its columns, or nothing
    const { rows: [board] } = await db.query<{ id: number }>(
      `INSERT INTO boards (creator_id, name, link_code, domain, duration_min)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [creatorId, name, linkCode, domain, minutes]
    );
    await db.query(
      `INSERT INTO board_columns (board_id, title, position) VALUES
       ($1, 'What went well', 1), ($1, 'What needs improvement', 2), ($1, 'Action items', 3)`,
      [board.id]
    );
  });

export const findBoard = async (linkCode: string) => {
  const { rows } = await pool.query<Board>(
    `SELECT b.id, b.name, b.domain, b.creator_id AS "creatorId",
            u.name AS creator, b.created_at AS "createdAt",
            b.duration_min AS "durationMin", b.ends_at AS "endsAt"
     FROM boards b JOIN users u ON u.id = b.creator_id
     WHERE b.link_code = $1`,
    [linkCode]
  );
  return rows.at(0);
};

export const findBoards = async (domain: string, limit: number) => {
  const { rows } = await pool.query<{ linkCode: string; name: string; createdAt: Date }>(
    `SELECT link_code AS "linkCode", name, created_at AS "createdAt" FROM boards
     WHERE domain = $1
     ORDER BY created_at DESC LIMIT $2`, // newest first
    [domain, limit]
  );
  return rows;
};

export const findColumns = async (boardId: number) => {
  const { rows } = await pool.query<{ id: number; title: string }>(
    'SELECT id, title FROM board_columns WHERE board_id = $1 ORDER BY position',
    [boardId]
  );
  return rows;
};

export const canOpenBoard = async (linkCode: string, domain?: string) => { // is it your company's board?
  const { rowCount } = await pool.query(
    'SELECT 1 FROM boards WHERE link_code = $1 AND domain = $2',
    [linkCode, domain]
  );
  return Boolean(rowCount);
};

export const startTimer = async (linkCode: string, domain: string, creatorId: number) => {
  const { rows } = await pool.query<{ endsAt: Date }>(
    `UPDATE boards SET ends_at = now() + duration_min * interval '1 minute'
     WHERE link_code = $1 AND domain = $2
       AND creator_id = $3     -- only the creator
       AND ends_at IS NULL     -- only once
     RETURNING ends_at AS "endsAt"`,
    [linkCode, domain, creatorId]
  );
  return rows.at(0); // undefined if not allowed
};

export const addTime = async (linkCode: string, domain: string, creatorId: number, minutes: number) => {
  const { rows } = await pool.query<{ endsAt: Date }>(
    `UPDATE boards SET ends_at = ends_at + $4 * interval '1 minute'
     WHERE link_code = $1 AND domain = $2 AND creator_id = $3
       AND ends_at > now()     -- only while it runs
     RETURNING ends_at AS "endsAt"`,
    [linkCode, domain, creatorId, minutes]
  );
  return rows.at(0); // undefined if not allowed
};

export const isLocked = async (linkCode: string, domain: string) => { // is the time up?
  const { rowCount } = await pool.query(
    'SELECT 1 FROM boards WHERE link_code = $1 AND domain = $2 AND ends_at <= now()',
    [linkCode, domain]
  );
  return Boolean(rowCount);
};
