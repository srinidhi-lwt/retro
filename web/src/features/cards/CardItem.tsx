import type { ReactNode } from 'react';
import type { Card } from '../../api/boards';
import { Down, Up } from '../../shared/icons';
import { Initial } from '../../shared/ui';
import { names, splitVotes } from './voters';
import { useVoting, WhyForm } from './voting';

const arrow = 'relative z-10 grid size-7 place-items-center rounded-lg text-[#6b7785] transition-colors before:absolute before:-inset-1.5 enabled:hover:bg-quiet disabled:opacity-50 aria-pressed:text-white';

type Props = { linkCode: string; card: Card; myId?: number; locked: boolean; onOpen: () => void };

export default function CardItem({ linkCode, card, myId, locked, onOpen }: Props) {
  const voting = useVoting(linkCode, card);
  const { ups, downs } = splitVotes(card, myId);
  const who = [ups.length > 0 && `${names(ups)} upvoted`, downs.length > 0 && `${names(downs)} downvoted`].filter(Boolean).join(', ');

  return (
    <article className="relative mt-2.5 rounded-[14px] bg-white p-3 transition-shadow hover:shadow-md">
      <div className="flex gap-3">
        <div className="flex w-7 shrink-0 flex-col items-center">
          <button disabled={locked} aria-label="Upvote" aria-pressed={card.myVote === 1} className={`${arrow} aria-pressed:bg-up`} onClick={voting.up}><Up className="size-3" /></button>
          <span className="text-sm leading-6 font-semibold tabular-nums">{card.score}</span>
          <button disabled={locked} aria-label="Downvote" aria-pressed={card.myVote === -1} className={`${arrow} aria-pressed:bg-down`} onClick={voting.down}><Down className="size-3" /></button>
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex min-h-7 items-center gap-1.5 text-[13px] text-muted"><Initial name={card.author} /><span className="min-w-0 wrap-anywhere">{card.author}</span></p>
          <button className="w-full text-left text-sm font-medium wrap-anywhere whitespace-pre-wrap after:absolute after:inset-0" onClick={onOpen}>{card.text}</button>
          {who && (
            <button aria-label={`See who voted: ${who}`} className="relative z-10 mt-1 block w-full py-0.5 text-left text-[13px]" onClick={onOpen}>
              {ups.length > 0 && <Line votes={ups} arrow={<Up className="size-[11px]" />} className="text-up" dot="bg-up-tint text-up-dark" />}
              {downs.length > 0 && <Line votes={downs} arrow={<Down className="size-[11px]" />} className="text-down-dark" dot="bg-down-tint text-down-dark" />}
            </button>
          )}
        </div>
      </div>
      {!locked && <WhyForm voting={voting} />}
    </article>
  );
}

const Line = ({ votes, arrow, className, dot }: { votes: Card['votes']; arrow: ReactNode; className: string; dot: string }) => (
  <span className={`flex min-h-7 items-center gap-1.5 ${className}`}>
    {arrow}
    <span className="flex shrink-0 pl-1.5">{votes.slice(0, 3).map((v) => <Initial key={v.userId} name={v.author} className={`-ml-1.5 size-6 border-2 border-white text-[10px] ${dot}`} />)}</span>
    <span className="min-w-0">{names(votes)}</span>
  </span>
);
