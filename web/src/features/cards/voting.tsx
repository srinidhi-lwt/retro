import { useState } from 'react';
import { errorText } from '../../api/api';
import { type Card } from '../../api/boards';
import { useVoteMutation } from '../../api/cards';

export const useVoting = (linkCode: string, card: Card) => { // used by the card and the pop-up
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
  const up = () => send(card.myVote === 1 ? null : 1);
  const down = () => (card.myVote === -1 ? send(null) : setAsking(!asking));
  return { up, down, send, asking, comment, setComment, error };
};

export const WhyForm = ({ voting }: { voting: ReturnType<typeof useVoting> }) => (
  <>
    {voting.asking && (
      <form className="relative z-10 mt-3" action={() => { voting.send(-1); }}>
        <input required autoFocus maxLength={200} aria-label="Why the downvote?" placeholder="Why? Press Enter" value={voting.comment} onChange={(e) => voting.setComment(e.target.value)}
          className="h-12 w-full rounded-xl border-2 border-down bg-white px-4 text-base md:text-sm outline-0 placeholder:text-muted" />
      </form>
    )}
    {voting.error && <p role="alert" className="error mt-3">{errorText(voting.error)}</p>}
  </>
);
