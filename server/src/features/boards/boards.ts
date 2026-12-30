import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import { addTime, createBoard, findBoard, findBoards, findColumns, isLocked, startTimer } from '../../repositories/boards';
import { findCard, findCards, insertCard } from '../../repositories/cards';
import { deleteVote, saveVote } from '../../repositories/votes';
import { tell } from '../live/live';

export const boards = Router();
const DURATIONS = [10, 20, 30, 40, 50, 60]; // minutes, same as the CHECK in the database

const sendCard = async (linkCode: string, cardId: number) => { // tell everyone on the board
  const card = await findCard(cardId);
  if (card) tell(linkCode, card);
};

boards.get('/', async (req, res) => {
  const limit = Math.min(Math.max(parseInt(String(req.query.limit)) || 5, 1), 100); // 1 to 100
  res.json(await findBoards(res.locals.domain, limit)); // domain from the session
});

boards.post('/', async (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const minutes = Number(req.body?.durationMin);
  if (!name || name.length > 100 || !DURATIONS.includes(minutes)) {
    res.status(400).json({ message: 'Enter a name and pick 10 to 60 minutes.' });
    return;
  }
  const { user, domain } = res.locals; // from the session
  const linkCode = randomBytes(16).toString('base64url'); // can't be guessed

  await createBoard({ creatorId: user.id, name, linkCode, domain, minutes });
  res.status(201).json({ linkCode }); // 201 = created
});

boards.post('/:linkCode/timer', async (req, res) => {
  const { user, domain } = res.locals;
  const board = await startTimer(req.params.linkCode, domain, user.id);
  if (!board) {
    res.status(409).json({ message: 'Only the creator can start the timer, and only once.' });
    return;
  }
  res.json(board);
  tell(req.params.linkCode, board); // everyone's countdown starts
});

boards.patch('/:linkCode/timer', async (req, res) => {
  const minutes = Number(req.body?.minutes);
  if (![5, 10].includes(minutes)) {
    res.status(400).json({ message: 'Add 5 or 10 minutes.' });
    return;
  }
  const { user, domain } = res.locals;
  const board = await addTime(req.params.linkCode, domain, user.id, minutes);
  if (!board) {
    res.status(409).json({ message: 'Only the creator can add time, while the timer runs.' });
    return;
  }
  res.json(board);
  tell(req.params.linkCode, board); // every countdown jumps
});

boards.get('/:linkCode', async (req, res) => {
  const board = await findBoard(req.params.linkCode);
  if (!board || board.domain !== res.locals.domain) { // same answer for both
    res.status(404).json({ message: 'Board not found, or you have no access.' });
    return;
  }
  const columns = await findColumns(board.id);
  const cards = await findCards(board.id, res.locals.user.id);
  res.json({ ...board, columns, cards });
});

boards.use('/:linkCode/cards', async (req, res, next) => { // before every card and vote route
  if (await isLocked(req.params.linkCode, res.locals.domain)) {
    res.status(409).json({ message: 'Time is up. This board is locked.' });
    return;
  }
  next(); // still open, go on to the route
});

boards.post('/:linkCode/cards', async (req, res) => {
  const text = String(req.body?.text ?? '').trim();
  const columnId = Number(req.body?.columnId);
  if (!text || text.length > 500 || !Number.isInteger(columnId)) {
    res.status(400).json({ message: 'Write something, up to 500 characters.' });
    return;
  }
  const { user, domain } = res.locals;
  const card = await insertCard({ authorId: user.id, text, columnId, linkCode: req.params.linkCode, domain });
  if (!card) {
    res.status(404).json({ message: 'Board not found, or you have no access.' });
    return;
  }
  res.status(201).json(card);
  tell(req.params.linkCode, { ...card, columnId, text, author: user.name, score: 0, votes: [] });
});

boards.put('/:linkCode/cards/:cardId/vote', async (req, res) => {
  const value = Number(req.body?.value);
  const cardId = Number(req.params.cardId);
  const comment = String(req.body?.comment ?? '').trim();
  if (![1, -1].includes(value) || !Number.isInteger(cardId) || comment.length > 200 || (value === -1 && !comment)) {
    res.status(400).json({ message: 'A downvote needs a comment, up to 200 characters.' });
    return;
  }
  const { user, domain } = res.locals;
  const saved = await saveVote({ userId: user.id, cardId, linkCode: req.params.linkCode, domain, value, comment });
  if (!saved) {
    res.status(404).json({ message: 'Card not found, or you have no access.' });
    return;
  }
  res.json({ message: 'Voted.' });
  sendCard(req.params.linkCode, cardId).catch(console.error); // already saved, so only log
});

boards.delete('/:linkCode/cards/:cardId/vote', async (req, res) => {
  const { user, domain } = res.locals;
  const cardId = Number(req.params.cardId);
  const removed = await deleteVote({ userId: user.id, cardId, linkCode: req.params.linkCode, domain });
  res.json({ message: 'Vote removed.' });
  if (removed) sendCard(req.params.linkCode, cardId).catch(console.error); // only if a vote was removed
});
