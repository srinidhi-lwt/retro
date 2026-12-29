import type { Server } from 'node:http';
import { WebSocketServer, type WebSocket } from 'ws';
import { pool } from '../../shared/db';
import { findSession } from '../auth/session';

const rooms = new Map<string, Set<WebSocket>>(); // board → its open calls

export const startLive = (server: Server) => {
  const wss = new WebSocketServer({ noServer: true }); // we decide who gets in

  server.on('upgrade', async (req, socket, head) => { // a browser asks to switch to WebSocket
    socket.on('error', console.error);
    try {
      const url = new URL(req.url ?? '', 'http://localhost');
      const board = url.searchParams.get('board') ?? '';
      const token = req.headers.cookie?.match(/(?:^|; )session=([^;]+)/)?.[1] ?? '';
      const user = await findSession(token); // who are you?
      const { rowCount } = await pool.query(
        'SELECT 1 FROM boards WHERE link_code = $1 AND domain = $2',
        [board, user?.email.split('@')[1]] // is it your company's board?
      );
      if (url.pathname !== '/api/live' || !rowCount) {
        socket.end('HTTP/1.1 401 Unauthorized\r\n\r\n'); // no
        return;
      }
      wss.handleUpgrade(req, socket, head, (ws) => join(board, ws)); // yes
    } catch (err) { console.error(err); socket.destroy(); }
  });
};

const join = (board: string, ws: WebSocket) => {
  const room = rooms.get(board) ?? new Set(); // find the room, or make one
  rooms.set(board, room.add(ws)); // put this call in it
  ws.on('error', console.error);
  ws.on('close', () => { // tab closed
    room.delete(ws);
    if (!room.size) rooms.delete(board); // empty room, forget it
  });
};

export const tell = (board: string, message: object) => {
  const text = JSON.stringify(message); // a WebSocket sends text, not objects
  for (const ws of rooms.get(board) ?? []) ws.send(text); // everyone on this board
};
