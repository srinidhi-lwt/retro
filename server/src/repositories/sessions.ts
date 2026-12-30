import { pool } from '../shared/db';
import type { User } from './users';

export const insertSession = (tokenHash: string, userId: number) =>
  pool.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [tokenHash, userId]
  );

export const findSessionUser = async (tokenHash: string) => {
  const { rows } = await pool.query<User>(
    `SELECT users.id, users.email, users.name
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE token_hash = $1 AND expires_at > NOW()`,
    [tokenHash]
  );
  return rows.at(0); // undefined if not logged in
};

export const removeSession = (tokenHash: string) =>
  pool.query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
