import { createHmac, randomInt } from 'node:crypto';
import { countAttempt, deleteOtp, upsertOtp } from '../../repositories/otps';

export const createCode = () =>
  String(randomInt(1_000_000)).padStart(6, '0'); // 42 becomes "000042"

export const hashCode = (email: string, code: string) =>
  createHmac('sha256', process.env.OTP_SECRET!)
    .update(`${email}:${code}`)
    .digest('hex');

export const saveCode = (email: string, code: string) => upsertOtp(email, hashCode(email, code));

export const checkCode = async (email: string, code: string) => {
  const otp = await countAttempt(email);
  if (otp?.code_hash !== hashCode(email, code)) return false;
  return deleteOtp(email, otp.code_hash); // a code works only once
};
