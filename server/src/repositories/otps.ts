import { pool } from '../shared/db';

export const upsertOtp = (email: string, codeHash: string) =>
  pool.query(
    `INSERT INTO otps (email, code_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '5 minutes')
     ON CONFLICT (email) DO UPDATE
     SET code_hash = EXCLUDED.code_hash,
         expires_at = EXCLUDED.expires_at,
         attempts = 0
     WHERE otps.expires_at - INTERVAL '5 minutes' < NOW() - INTERVAL '1 minute'`, // old code was made over a minute ago
    [email, codeHash]
  );

export const countAttempt = async (email: string) => {
  const { rows } = await pool.query<{ code_hash: string }>(
    `UPDATE otps SET attempts = attempts + 1
     WHERE email = $1 AND expires_at > NOW() AND attempts < 5
     RETURNING code_hash`, // no row if expired or too many tries
    [email]
  );
  return rows.at(0);
};

export const deleteOtp = async (email: string, codeHash: string) => {
  const { rowCount } = await pool.query(
    'DELETE FROM otps WHERE email = $1 AND code_hash = $2',
    [email, codeHash]
  );
  return rowCount === 1; // false if someone already used it
};
