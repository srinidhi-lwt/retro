import { Router } from 'express';
import { isAllowedEmail } from './allowedEmail';
import { pool } from '../../shared/db';
import { sendCode } from './email';
import { checkCode, createCode, saveCode } from './otp';
import { requireAuth } from './requireAuth';
import { createSession, deleteSession } from './session';

export const auth = Router();

auth.post('/send-otp', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ message: 'Enter a valid email.' });
    return; // stop here
  }
  if (!isAllowedEmail(email)) {
    res.status(400).json({ message: 'Use your work email.' });
    return;
  }

  const code = createCode();
  const saved = await saveCode(email, code);
  if (saved.rowCount === 0) { // the last code is under a minute old
    res.status(429).json({ message: 'Wait a minute, then try again.' });
    return;
  }
  await sendCode(email, code);
  res.json({ message: 'Code sent.' });
});

auth.post('/verify-otp', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const code = String(req.body?.code ?? '').trim();
  if (!(await checkCode(email, code))) {
    res.status(401).json({ message: 'Wrong or expired code.' });
    return;
  }
  const { rows: [user] } = await pool.query(
    `INSERT INTO users (email) VALUES ($1)
     ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
     RETURNING id, email, name`, // new or existing user
    [email]
  );
  res.cookie('session', await createSession(user.id), {
    httpOnly: true, // JavaScript can't read it
    sameSite: 'lax', // not sent with POSTs from other sites
    secure: process.env.NODE_ENV === 'production', // HTTPS only
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
  res.json({ user });
});

auth.get('/me', requireAuth, (_req, res) => {
  res.json({ user: res.locals.user });
});

auth.patch('/me', requireAuth, async (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  if (!name || name.length > 50) {
    res.status(400).json({ message: 'Enter a name, up to 50 characters.' });
    return;
  }
  const { rows: [user] } = await pool.query(
    'UPDATE users SET name = $1 WHERE id = $2 RETURNING id, email, name',
    [name, res.locals.user.id] // from the session, not from the browser
  );
  res.json({ user });
});

auth.post('/logout', async (req, res) => {
  await deleteSession(String(req.cookies.session ?? ''));
  res.clearCookie('session', { httpOnly: true, sameSite: 'lax' });
  res.json({ message: 'Logged out.' });
});
