import { pool } from '../shared/db';

type Where = { userId: number; cardId: number; linkCode: string; domain: string };

export const saveVote = async ({ userId, cardId, linkCode, domain, value, comment }: Where & { value: number; comment: string }) => {
  const { rowCount } = await pool.query(
    `INSERT INTO votes (card_id, user_id, value, comment)
     SELECT k.id, $1, $2, $3
     FROM cards k JOIN board_columns c ON c.id = k.column_id JOIN boards b ON b.id = c.board_id
     WHERE k.id = $4 AND b.link_code = $5 AND b.domain = $6
     ON CONFLICT (card_id, user_id) DO UPDATE
     SET value = EXCLUDED.value, comment = EXCLUDED.comment`, // voting again changes the vote
    [userId, value, comment, cardId, linkCode, domain]
  );
  return Boolean(rowCount); // false if the card isn't on this board
};

export const deleteVote = async ({ userId, cardId, linkCode, domain }: Where) => {
  const { rowCount } = await pool.query(
    `DELETE FROM votes v
     USING cards k, board_columns c, boards b
     WHERE v.card_id = k.id AND k.column_id = c.id AND c.board_id = b.id
       AND v.user_id = $1 AND k.id = $2 AND b.link_code = $3 AND b.domain = $4`,
    [userId, cardId, linkCode, domain]
  );
  return Boolean(rowCount); // false if there was no vote
};
