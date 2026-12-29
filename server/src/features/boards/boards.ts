import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import { pool, transaction } from '../../shared/db';
import { tell } from '../live/live';

export const boards = Router();
const DURATIONS = [10, 20, 30, 40, 50, 60]; // minutes, same as the CHECK in the database

boards.post('/', async (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const minutes = Number(req.body?.durationMin);
  if (!name || name.length > 100 || !DURATIONS.includes(minutes)) {
    res.status(400).json({ message: 'Enter a name and pick 10 to 60 minutes.' });
    return;
  }
  const { user, domain } = res.locals; // from the session
  const linkCode = randomBytes(16).toString('base64url'); // can't be guessed

  await transaction(async (db) => {
    const { rows: [board] } = await db.query(
      `INSERT INTO boards (creator_id, name, link_code, domain, duration_min)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [user.id, name, linkCode, domain, minutes]
    );
    await db.query(
      `INSERT INTO board_columns (board_id, title, position) VALUES
       ($1, 'What went well', 1), ($1, 'What needs improvement', 2), ($1, 'Action items', 3)`,
      [board.id]
    );
  });
  res.status(201).json({ linkCode }); // 201 = created
});

boards.get('/:linkCode', async (req, res) => {
  const { rows: [board] } = await pool.query(
    `SELECT id, name, domain, creator_id AS "creatorId",
            duration_min AS "durationMin", ends_at AS "endsAt"
     FROM boards WHERE link_code = $1`,
    [req.params.linkCode]
  );
  if (!board || board.domain !== res.locals.domain) { // same answer for both
    res.status(404).json({ message: 'Board not found, or you have no access.' });
    return;
  }
  const { rows: columns } = await pool.query(
    'SELECT id, title FROM board_columns WHERE board_id = $1 ORDER BY position',
    [board.id]
  );
  const { rows: cards } = await pool.query(
    `SELECT k.id, k.column_id AS "columnId", k.text, u.name AS author,
            COALESCE(SUM(v.value), 0)::int AS score,
            MAX(v.value) FILTER (WHERE v.user_id = $2) AS "myVote",
            COALESCE(
              json_agg(json_build_object('userId', v.user_id, 'author', vu.name, 'value', v.value, 'text', v.comment) ORDER BY v.created_at)
                FILTER (WHERE v.comment <> ''), '[]'
            ) AS comments
     FROM cards k
     JOIN board_columns c ON c.id = k.column_id
     JOIN users u ON u.id = k.author_id
     LEFT JOIN votes v ON v.card_id = k.id
     LEFT JOIN users vu ON vu.id = v.user_id -- who voted
     WHERE c.board_id = $1
     GROUP BY k.id, u.name
     ORDER BY score DESC, k.id`, // highest first, then older first
    [board.id, res.locals.user.id]
  );
  res.json({ ...board, columns, cards });
});

boards.post('/:linkCode/cards', async (req, res) => {
  const text = String(req.body?.text ?? '').trim();
  const columnId = Number(req.body?.columnId);
  if (!text || text.length > 500 || !Number.isInteger(columnId)) {
    res.status(400).json({ message: 'Write something, up to 500 characters.' });
    return;
  }
  const { user, domain } = res.locals;
  const { rows: [card] } = await pool.query(
    `INSERT INTO cards (column_id, author_id, text)
     SELECT c.id, $1, $2
     FROM board_columns c JOIN boards b ON b.id = c.board_id
     WHERE c.id = $3 AND b.link_code = $4 AND b.domain = $5
     RETURNING id`, // no row if the column isn't on this board
    [user.id, text, columnId, req.params.linkCode, domain]
  );
  if (!card) {
    res.status(404).json({ message: 'Board not found, or you have no access.' });
    return;
  }
  res.status(201).json(card);
  tell(req.params.linkCode, { id: card.id, columnId, text, author: user.name, score: 0, comments: [] });
});

boards.put('/:linkCode/cards/:cardId/vote', async (req, res) => {
  const value = Number(req.body?.value);
  const cardId = Number(req.params.cardId);
  const comment = String(req.body?.comment ?? '').trim();
  if (![1, -1].includes(value) || !Number.isInteger(cardId) || comment.length > 200 || (value === -1 && !comment)) {
    res.status(400).json({ message: 'A downvote needs a comment, up to 200 characters.' });
    return;
  }
  const { user, domain } = res.locals;
  const { rowCount } = await pool.query(
    `INSERT INTO votes (card_id, user_id, value, comment)
     SELECT k.id, $1, $2, $3
     FROM cards k JOIN board_columns c ON c.id = k.column_id JOIN boards b ON b.id = c.board_id
     WHERE k.id = $4 AND b.link_code = $5 AND b.domain = $6
     ON CONFLICT (card_id, user_id) DO UPDATE
     SET value = EXCLUDED.value, comment = EXCLUDED.comment`, // voting again changes the vote
    [user.id, value, comment, cardId, req.params.linkCode, domain]
  );
  if (!rowCount) {
    res.status(404).json({ message: 'Card not found, or you have no access.' });
    return;
  }
  res.json({ message: 'Voted.' });
});

boards.delete('/:linkCode/cards/:cardId/vote', async (req, res) => {
  const { user, domain } = res.locals;
  await pool.query(
    `DELETE FROM votes v
     USING cards k, board_columns c, boards b
     WHERE v.card_id = k.id AND k.column_id = c.id AND c.board_id = b.id
       AND v.user_id = $1 AND k.id = $2 AND b.link_code = $3 AND b.domain = $4`,
    [user.id, Number(req.params.cardId), req.params.linkCode, domain]
  );
  res.json({ message: 'Vote removed.' });
});
