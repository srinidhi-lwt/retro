import { pool } from '../shared/db';

type Card = {
  id: number; columnId: number; text: string; createdAt: Date; author: string; score: number;
  votes: { userId: number; author: string; value: 1 | -1; text: string }[];
};
type NewCard = { authorId: number; text: string; columnId: number; linkCode: string; domain: string };

export const findCard = async (cardId: number) => {
  const { rows } = await pool.query<Card>(
    `SELECT k.id, k.column_id AS "columnId", k.text, k.created_at AS "createdAt", u.name AS author,
            COALESCE(SUM(v.value), 0)::int AS score,
            COALESCE(
              json_agg(json_build_object('userId', v.user_id, 'author', vu.name, 'value', v.value, 'text', v.comment) ORDER BY v.created_at)
                FILTER (WHERE v.user_id IS NOT NULL), '[]'
            ) AS votes
     FROM cards k
     JOIN users u ON u.id = k.author_id
     LEFT JOIN votes v ON v.card_id = k.id
     LEFT JOIN users vu ON vu.id = v.user_id
     WHERE k.id = $1
     GROUP BY k.id, u.name`, // no myVote: it differs for each person
    [cardId]
  );
  return rows.at(0);
};

export const findCards = async (boardId: number, userId: number) => {
  const { rows } = await pool.query<Card & { myVote: 1 | -1 | null }>(
    `SELECT k.id, k.column_id AS "columnId", k.text, k.created_at AS "createdAt", u.name AS author,
            COALESCE(SUM(v.value), 0)::int AS score,
            MAX(v.value) FILTER (WHERE v.user_id = $2) AS "myVote",
            COALESCE(
              json_agg(json_build_object('userId', v.user_id, 'author', vu.name, 'value', v.value, 'text', v.comment) ORDER BY v.created_at)
                FILTER (WHERE v.user_id IS NOT NULL), '[]'
            ) AS votes
     FROM cards k
     JOIN board_columns c ON c.id = k.column_id
     JOIN users u ON u.id = k.author_id
     LEFT JOIN votes v ON v.card_id = k.id
     LEFT JOIN users vu ON vu.id = v.user_id -- who voted
     WHERE c.board_id = $1
     GROUP BY k.id, u.name
     ORDER BY score DESC, k.id`, // highest first, then older first
    [boardId, userId]
  );
  return rows;
};

export const insertCard = async ({ authorId, text, columnId, linkCode, domain }: NewCard) => {
  const { rows } = await pool.query<{ id: number; createdAt: Date }>(
    `INSERT INTO cards (column_id, author_id, text)
     SELECT c.id, $1, $2
     FROM board_columns c JOIN boards b ON b.id = c.board_id
     WHERE c.id = $3 AND b.link_code = $4 AND b.domain = $5
     RETURNING id, created_at AS "createdAt"`, // no row if the column isn't on this board
    [authorId, text, columnId, linkCode, domain]
  );
  return rows.at(0);
};
