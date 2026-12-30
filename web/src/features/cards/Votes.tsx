import { useState, type ReactNode } from 'react';
import { errorText } from '../../api/api';
import { type Card } from '../../api/boards';
import { useVoteMutation } from '../../api/cards';
import { Input } from '../../shared/ui';

const style = 'relative z-10 size-7 rounded-full text-[10px] text-slate-500 transition-colors';
const up = `${style} hover:bg-emerald-50 hover:text-emerald-800 aria-pressed:bg-emerald-100 aria-pressed:text-emerald-800`;
const down = `${style} hover:bg-rose-50 hover:text-rose-800 aria-pressed:bg-rose-100 aria-pressed:text-rose-800`;

type Props = { linkCode: string; card: Card; children?: ReactNode };

export default function Votes({ linkCode, card, children }: Props) {
  const [asking, setAsking] = useState(false); // is the comment box open?
  const [comment, setComment] = useState('');
  const [vote, { isLoading, error }] = useVoteMutation();
  const send = async (value: 1 | -1 | null) => {
    if (isLoading) return; // still saving the last click
    const { error } = await vote({ linkCode, cardId: card.id, value, comment: value === -1 ? comment : '' });
    if (!error) {
      setAsking(false); // close the box
      setComment(''); // empty it for next time
    }
  };

  return (
    <div className="mt-2 text-sm">
      <div className="flex items-center gap-1">
        <button aria-label="Upvote" aria-pressed={card.myVote === 1} className={up} onClick={() => send(card.myVote === 1 ? null : 1)}>▲</button>
        <span className="min-w-5 text-center font-semibold tabular-nums">{card.score}</span>
        <button aria-label="Downvote" aria-pressed={card.myVote === -1} className={down} onClick={() => (card.myVote === -1 ? send(null) : setAsking(!asking))}>▼</button>
        {children}
      </div>
      {asking && (
        <form className="relative z-10 mt-2" action={() => { send(-1); }}>
          <Input required autoFocus maxLength={200} placeholder="Why? Then press Enter" value={comment} onChange={(e) => setComment(e.target.value)} />
        </form>
      )}
      {error && <p role="alert" className="error mt-2">{errorText(error)}</p>}
    </div>
  );
}
