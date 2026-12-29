import type { RequestHandler } from 'express';
import { findSession } from './session';

export const requireAuth: RequestHandler = async (req, res, next) => {
  const user = await findSession(String(req.cookies.session ?? ''));
  if (!user) {
    res.status(401).json({ message: 'Please log in.' });
    return;
  }
  res.locals.user = user; // id, email, name
  res.locals.email = user.email; // such as asha@acme.com
  res.locals.domain = user.email.split('@')[1]; // such as acme.com
  next();
};
