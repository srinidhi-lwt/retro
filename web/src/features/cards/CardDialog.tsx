import { useEffect, useRef } from 'react';
import type { Card } from '../../api/boards';
import { QuietButton } from '../../shared/ui';
import Votes from './Votes';

type Props = { linkCode: string; card: Card; onClose: () => void };

export default function CardDialog({ linkCode, card, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []); // open when it appears

  return (
    <dialog ref={ref} aria-label="Card" onClose={onClose} className="m-auto w-full max-w-lg rounded-2xl p-6 text-slate-900 shadow-xl backdrop:bg-violet-300/50">
      <p className="text-xl font-semibold break-words whitespace-pre-wrap">{card.text}</p>
      <p className="mt-1 text-sm text-slate-500">{card.author}</p>
      <Votes linkCode={linkCode} card={card} />
      {card.comments.map((c) => (
        <p key={c.userId} className={`mt-2 rounded-xl px-3 py-2 break-words ${c.value === 1 ? 'bg-emerald-50' : 'bg-rose-50'}`}>{c.value === 1 ? '▲' : '▼'} <b>{c.author}</b>: {c.text}</p>
      ))}
      <div className="mt-5 text-right"><QuietButton onClick={() => ref.current?.close()}>Close</QuietButton></div>
    </dialog>
  );
}
