import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Card } from '../../api/boards';
import { Chevron, Down, Up } from '../../shared/icons';
import { Initial, QuietButton } from '../../shared/ui';
import { names, splitVotes } from './voters';
import { useVoting, WhyForm } from './voting';

const pill = 'inline-flex h-10 items-center gap-1.5 rounded-full border-2 px-4 font-medium transition-colors aria-pressed:text-white';

type Props = { linkCode: string; card: Card; myId?: number; column: ReactNode; onClose: () => void };

export default function CardDialog({ linkCode, card, myId, column, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []); // open when it appears
  const voting = useVoting(linkCode, card);
  const { ups, downs } = splitVotes(card, myId);
  const [upsOpen] = useState(!downs.length); // no comments to read, so start with the upvotes

  return (
    <dialog ref={ref} aria-label="Card" onClose={onClose} className="m-auto w-[calc(100%-32px)] max-w-[560px] rounded-[20px] p-5 text-ink shadow-xl backdrop:bg-[#d6e2ee]/80 sm:p-7">
      {column}
      <p className="mt-4 flex items-center gap-1.5 text-[13px] text-muted"><Initial name={card.author} /><span className="min-w-0 wrap-anywhere">{card.author}</span></p>
      <h2 className="mt-1.5 text-lg leading-snug font-semibold wrap-anywhere whitespace-pre-wrap">{card.text}</h2>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <button aria-pressed={card.myVote === 1} className={`${pill} border-up-tint text-up hover:bg-up-soft aria-pressed:border-up aria-pressed:bg-up`} onClick={voting.up}><Up className="size-3" />Upvote</button>
        <button aria-pressed={card.myVote === -1} className={`${pill} border-down-tint text-down-dark hover:bg-down-soft aria-pressed:border-down aria-pressed:bg-down`} onClick={voting.down}><Down className="size-3" />Downvote</button>
      </div>
      <WhyForm voting={voting} />
      <div className="mt-5 space-y-2.5">
        <Voters title="Downvoted" none="No downvotes" votes={downs} open icon={<Down className="size-3.5" />} look="bg-down-soft text-down-dark" dot="bg-down-tint text-down-dark" />
        <Voters title="Upvoted" none="No upvotes yet" votes={ups} open={upsOpen} icon={<Up className="size-3.5" />} look="bg-up-soft text-up" dot="bg-up-tint text-up-dark" />
      </div>
      <div className="mt-4"><QuietButton onClick={() => ref.current?.close()}>Close</QuietButton></div>
    </dialog>
  );
}

type VotersProps = { title: string; none: string; votes: Card['votes']; open: boolean; icon: ReactNode; look: string; dot: string };
const Voters = ({ title, none, votes, open, icon, look, dot }: VotersProps) => {
  const row = 'flex min-h-13 items-center gap-2.5 px-4 py-2 font-semibold';
  if (!votes.length) return <p className={`rounded-2xl ${row} ${look}`}>{icon}{none}</p>;
  return (
    <details open={open} className={`group rounded-2xl ${look}`}>
      <summary className={`list-none rounded-2xl [&::-webkit-details-marker]:hidden ${row}`}>
        {icon}<span className="shrink-0">{title} ({votes.length})</span>
        <span className="min-w-0 flex-1 truncate font-normal"><span className="group-open:hidden">{names(votes)}</span></span>
        <Chevron className="group-open:rotate-180" />
      </summary>
      <ul className="max-h-56 overflow-y-auto px-4 pb-3 text-ink">
        {votes.map((v) => (
          <li key={v.userId} className="flex gap-2.5 py-1.5">
            <Initial name={v.author} className={`size-8 text-sm ${dot}`} />
            <span className="min-w-0 pt-1 wrap-anywhere">{v.author}{v.text && <span className="block text-muted">{v.text}</span>}</span>
          </li>
        ))}
      </ul>
    </details>
  );
};
