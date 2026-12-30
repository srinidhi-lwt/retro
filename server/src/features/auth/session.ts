import { createHash, randomBytes } from 'node:crypto';
import { findSessionUser, insertSession, removeSession } from '../../repositories/sessions';

const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

export const createSession = async (userId: number) => {
  const token = randomBytes(32).toString('base64url');
  await insertSession(hashToken(token), userId);
  return token; // browser gets the real token, our DB has only its hash
};

export const findSession = (token: string) => findSessionUser(hashToken(token));

export const deleteSession = (token: string) => removeSession(hashToken(token));
