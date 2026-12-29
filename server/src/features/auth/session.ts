import { createHash, randomBytes } from 'node:crypto';
import { pool } from '../../shared/db';

const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

export const createSession = async (userId: number) => {
  const token = randomBytes(32).toString('base64url');
  await pool.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [hashToken(token), userId]
  );
  return token; // browser gets the real token, our DB has only its hash
};

export const findSession = async (token: string) => {
  const { rows: [user] } = await pool.query(
    `SELECT users.id, users.email, users.name
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE token_hash = $1 AND expires_at > NOW()`,
    [hashToken(token)]
  );
  return user; // undefined if not logged in
};

export const deleteSession = (token: string) =>
  pool.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(token)]);
