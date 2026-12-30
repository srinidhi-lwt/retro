import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { boardsApi, type Card } from '../../api/boards';
import type { AppDispatch } from '../../store';

export const useLiveCards = (linkCode: string, loaded: boolean) => {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (!loaded) return; // wait for the board
    const ws = new WebSocket(`/api/live?board=${linkCode}`);
    ws.onmessage = (e) => {
      const card: Omit<Card, 'myVote'> = JSON.parse(e.data);
      dispatch(boardsApi.util.updateQueryData('getBoard', linkCode, (board) => {
        if (board.cards.some((c) => c.id === card.id)) return; // already here
        board.cards.push({ ...card, myVote: null });
        board.cards.sort((a, b) => b.score - a.score || a.id - b.id); // highest first
      }));
    };
    return () => ws.close(); // left the page
  }, [linkCode, loaded, dispatch]);
};
