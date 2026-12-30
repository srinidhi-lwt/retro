import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { boardsApi, type Card } from '../../api/boards';
import type { AppDispatch } from '../../store';

type LiveCard = Omit<Card, 'myVote'>;

export const useLiveCards = (linkCode: string, loaded: boolean) => {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (!loaded) return; // wait for the board
    let ws: WebSocket;
    let timer: ReturnType<typeof setTimeout>;

    const connect = () => {
      ws = new WebSocket(`/api/live?board=${linkCode}`);
      ws.onopen = () => dispatch(boardsApi.util.invalidateTags(['Board'])); // load what we missed
      ws.onmessage = (e) => {
        const message: LiveCard | { endsAt: string } = JSON.parse(e.data);
        dispatch(boardsApi.util.updateQueryData('getBoard', linkCode, (board) => {
          if ('endsAt' in message) { // the timer started
            board.endsAt = message.endsAt;
            return;
          }
          const old = board.cards.find((c) => c.id === message.id);
          if (old) Object.assign(old, message); // new score and votes, my own vote stays
          else board.cards.push({ ...message, myVote: null });
          board.cards.sort((a, b) => b.score - a.score || a.id - b.id); // highest first
        }));
      };
      ws.onclose = () => { timer = setTimeout(connect, 2000); }; // lost it, try again
    };

    connect();
    return () => { // left the page
      ws.onclose = null; // closed on purpose, don't reconnect
      clearTimeout(timer);
      ws.close();
    };
  }, [linkCode, loaded, dispatch]);
};
