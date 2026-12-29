import { useState } from 'react';
import { useParams } from 'react-router';
import AddCard from './AddCard';
import CardDialog from './CardDialog';
import { errorText, useGetBoardQuery } from './store';
import Votes from './Votes';

export default function BoardPage() {
  const { linkCode = '' } = useParams(); // from the address
  const { data: board, error } = useGetBoardQuery(linkCode);
  const [openId, setOpenId] = useState<number | null>(null); // which card is open
  const openCard = board?.cards.find((card) => card.id === openId);
  if (error) return <p role="alert" className="p-6 text-red-600">{errorText(error)}</p>;
  if (!board) return <p className="p-6">Loading...</p>;

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <h1 className="mb-4 text-2xl font-bold">{board.name}</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {board.columns.map((c) => (
          <section key={c.id} className="min-h-60 rounded-xl bg-white p-4 shadow">
            <h2 className="font-semibold">{c.title}</h2>
            {board.cards.filter((card) => card.columnId === c.id).map((card) => (
              <article key={card.id} className="mt-3 rounded-lg border border-slate-200 p-3">
                <button className="w-full text-left break-words whitespace-pre-wrap" onClick={() => setOpenId(card.id)}>{card.text}</button>
                <p className="mt-1 text-sm text-slate-500">{card.author}</p>
                <Votes linkCode={linkCode} card={card}>
                  {card.comments.length > 0 && <span className="ml-auto text-slate-500">{card.comments.length} comment{card.comments.length > 1 && 's'}</span>}
                </Votes>
              </article>
            ))}
            <AddCard linkCode={linkCode} columnId={c.id} />
          </section>
        ))}
      </div>
      {openCard && <CardDialog linkCode={linkCode} card={openCard} onClose={() => setOpenId(null)} />}
    </main>
  );
}
