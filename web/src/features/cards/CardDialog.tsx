import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Card } from '../../api/boards';
import { Chevron, Cross, Down, Up } from '../../shared/icons';
import { Initial } from '../../shared/ui';
import { names, splitVotes } from './voters';
import { useVoting, WhyForm } from './voting';

const pill = 'relative inline-flex h-8 items-center gap-1.5 rounded-full border-2 px-3 text-[13px] font-medium before:absolute before:-inset-1.5 transition-colors disabled:opacity-50 aria-pressed:text-white';

const addedAt = (iso: string) => // "30 Dec, 5:20 pm", in the reader's own time zone
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

type Props = { linkCode: string; card: Card; myId?: number; locked: boolean; column: ReactNode; onClose: () => void };

export default function CardDialog({ linkCode, card, myId, locked, column, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []); // open when it appears
  const voting = useVoting(linkCode, card);
  const { ups, downs } = splitVotes(card, myId);
  const [upsOpen] = useState(!downs.length); // no comments to read, so start with the upvotes

  return (
    <dialog ref={ref} aria-label="Card" onClose={onClose} className="m-auto w-[calc(100%-32px)] max-w-[560px] rounded-[20px] p-5 text-ink shadow-xl backdrop:bg-[#d6e2ee]/80 sm:p-7">
      <button aria-label="Close" className="sticky -top-2 z-10 float-right -mt-2 -mr-2 grid size-10 place-items-center rounded-full bg-white text-muted transition-colors hover:bg-quiet hover:text-ink" onClick={() => ref.current?.close()}><Cross /></button>
      {column}
      <p className="mt-4 flex items-center gap-2 text-[13px] text-muted"><Initial name={card.author} className="size-6 bg-[#e6ecf2] text-xs text-[#3d4a58]" /><span className="min-w-0 text-base font-medium wrap-anywhere text-ink">{card.author}</span><time dateTime={card.createdAt} className="shrink-0">· {addedAt(card.createdAt)}</time></p>
      <h2 className="mt-1.5 text-lg leading-snug font-semibold wrap-anywhere whitespace-pre-wrap">{card.text}</h2>
      <div className="mt-5 flex flex-wrap gap-3">
        <button disabled={locked} aria-pressed={card.myVote === 1} className={`${pill} border-up-tint text-up enabled:hover:bg-up-soft aria-pressed:border-up aria-pressed:bg-up`} onClick={voting.up}><Up className="size-2.5" />Upvote</button>
        <button disabled={locked} aria-pressed={card.myVote === -1} className={`${pill} border-down-tint text-down-dark enabled:hover:bg-down-soft aria-pressed:border-down aria-pressed:bg-down`} onClick={voting.down}><Down className="size-2.5" />Downvote</button>
      </div>
      {!locked && <WhyForm voting={voting} />}
      <div className="mt-5 space-y-2.5">
        <Voters title="Downvoted" none="No downvotes" votes={downs} open icon={<Down className="size-3.5" />} look="bg-down-soft text-down-dark" dot="bg-down-tint text-down-dark" />
        <Voters title="Upvoted" none="No upvotes yet" votes={ups} open={upsOpen} icon={<Up className="size-3.5" />} look="bg-up-soft text-up" dot="bg-up-tint text-up-dark" />
      </div>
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
