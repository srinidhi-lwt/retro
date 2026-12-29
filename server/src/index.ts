import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';
import { auth } from './features/auth/auth';
import { boards } from './features/boards/boards';
import { startLive } from './features/live/live';
import { pool } from './shared/db';
import { requireAuth } from './features/auth/requireAuth';

const app = express();
const PORT = Number(process.env.PORT) || 8100;

app.use(express.json()); // turns JSON text into req.body
app.use(cookieParser()); // fills req.cookies
app.use('/api/auth', auth);
app.use('/api/boards', requireAuth, boards); // every board route needs login

app.get('/health', async (_req, res) => {
  await pool.query('SELECT 1'); // fails if the database is down
  res.json({ ok: true });
});

app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err); // full details stay in our log
  const status = err.status ?? 500; // e.g. 400 for broken JSON
  res.status(status).json({ message: 'Something went wrong. Please try again.' });
});

const server = app.listen(PORT, () => console.log(`Retro server on http://localhost:${PORT}`));
startLive(server);

