import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { boardsApi, type Card } from '../../api/boards';
import type { AppDispatch } from '../../store';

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
        const card: Omit<Card, 'myVote'> = JSON.parse(e.data);
        dispatch(boardsApi.util.updateQueryData('getBoard', linkCode, (board) => {
          const old = board.cards.find((c) => c.id === card.id);
          if (old) Object.assign(old, card); // new score and votes, my own vote stays
          else board.cards.push({ ...card, myVote: null });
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
