import { useEffect, useRef } from 'react';
import type { Card } from './store';
import Votes from './Votes';

type Props = { linkCode: string; card: Card; onClose: () => void };

export default function CardDialog({ linkCode, card, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []); // open when it appears

  return (
    <dialog ref={ref} aria-label="Card" onClose={onClose} className="m-auto w-full max-w-lg rounded-xl p-6 backdrop:bg-black/40">
      <p className="text-lg break-words whitespace-pre-wrap">{card.text}</p>
      <p className="mt-1 text-sm text-slate-500">{card.author}</p>
      <Votes linkCode={linkCode} card={card} />
      {card.comments.map((c) => (
        <p key={c.userId} className="mt-2 break-words">{c.value === 1 ? '▲' : '▼'} <b>{c.author}</b>: {c.text}</p>
      ))}
      <button className="mt-4 text-indigo-600" onClick={() => ref.current?.close()}>Close</button>
    </dialog>
  );
}
