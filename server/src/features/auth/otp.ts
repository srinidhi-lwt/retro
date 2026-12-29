import { createHmac, randomInt } from 'node:crypto';
import { pool } from '../../shared/db';

export const createCode = () =>
  String(randomInt(1_000_000)).padStart(6, '0'); // 42 becomes "000042"

export const hashCode = (email: string, code: string) =>
  createHmac('sha256', process.env.OTP_SECRET!)
    .update(`${email}:${code}`)
    .digest('hex');

export const saveCode = (email: string, code: string) =>
  pool.query(
    `INSERT INTO otps (email, code_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '5 minutes')
     ON CONFLICT (email) DO UPDATE
     SET code_hash = EXCLUDED.code_hash,
         expires_at = EXCLUDED.expires_at,
         attempts = 0
     WHERE otps.expires_at - INTERVAL '5 minutes' < NOW() - INTERVAL '1 minute'`, // old code was made over a minute ago
    [email, hashCode(email, code)]
  );

export const checkCode = async (email: string, code: string) => {
  const { rows: [otp] } = await pool.query(
    `UPDATE otps SET attempts = attempts + 1
     WHERE email = $1 AND expires_at > NOW() AND attempts < 5
     RETURNING code_hash`, // no row if expired or too many tries
    [email]
  );
  if (otp?.code_hash !== hashCode(email, code)) return false;

  const used = await pool.query(
    'DELETE FROM otps WHERE email = $1 AND code_hash = $2',
    [email, otp.code_hash]
  );
  return used.rowCount === 1; // a code works only once
};
