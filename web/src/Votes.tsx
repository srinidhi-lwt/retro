import { useState, type ReactNode } from 'react';
import { errorText, useVoteMutation, type Card } from './store';
import { Input } from './ui';

const style = 'size-8 rounded-lg hover:bg-slate-100 aria-pressed:bg-indigo-100 aria-pressed:text-indigo-700';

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
      <div className="flex items-center gap-2">
        <button aria-label="Upvote" aria-pressed={card.myVote === 1} className={style} onClick={() => send(card.myVote === 1 ? null : 1)}>▲</button>
        <span className="font-semibold">{card.score}</span>
        <button aria-label="Downvote" aria-pressed={card.myVote === -1} className={style} onClick={() => (card.myVote === -1 ? send(null) : setAsking(!asking))}>▼</button>
        {children}
      </div>
      {asking && (
        <form className="mt-2" action={() => { send(-1); }}>
          <Input required autoFocus maxLength={200} placeholder="Why? Then press Enter" value={comment} onChange={(e) => setComment(e.target.value)} />
        </form>
      )}
      {error && <p role="alert" className="mt-2 text-red-600">{errorText(error)}</p>}
    </div>
  );
}
