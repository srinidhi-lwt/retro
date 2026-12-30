import { useState } from 'react';
import { useParams } from 'react-router';
import AddCard from '../cards/AddCard';
import CardDialog from '../cards/CardDialog';
import { errorText } from '../../api/api';
import { useGetBoardQuery } from '../../api/boards';
import Votes from '../cards/Votes';
import { useLiveCards } from './useLiveCards';

// one look per column, in order: went well, needs improvement, action items
const LOOKS = [
  { column: 'border-emerald-200 bg-emerald-50', title: 'text-emerald-900', bar: 'bg-emerald-300' },
  { column: 'border-amber-200 bg-amber-50', title: 'text-amber-900', bar: 'bg-amber-300' },
  { column: 'border-sky-200 bg-sky-50', title: 'text-sky-900', bar: 'bg-sky-300' },
];

export default function BoardPage() {
  const { linkCode = '' } = useParams(); // from the address
  const { currentData: board, error } = useGetBoardQuery(linkCode, { refetchOnMountOrArgChange: true }); // always fresh when we open it
  useLiveCards(linkCode, Boolean(board));
  const [openId, setOpenId] = useState<number | null>(null); // which card is open
  const openCard = board?.cards.find((card) => card.id === openId);
  if (error) return <p role="alert" className="error m-6">{errorText(error)}</p>;
  if (!board) return <p className="p-6">Loading...</p>;

  return (
    <main className="min-h-screen">
      <h1 className="border-b border-violet-100 bg-white px-4 py-4 text-2xl font-bold break-words text-violet-900 sm:px-6">{board.name}</h1>
      <div className="grid grid-cols-1 items-start gap-4 p-4 sm:p-6 md:grid-cols-3">
        {board.columns.map((c, i) => (
          <section key={c.id} className={`rounded-2xl border p-4 ${LOOKS[i].column}`}>
            <h2 className={`text-lg font-bold ${LOOKS[i].title}`}>{c.title}</h2>
            <div className={`mt-2 h-1 w-10 rounded-full ${LOOKS[i].bar}`} />
            {board.cards.filter((card) => card.columnId === c.id).map((card) => (
              <article key={card.id} className="relative mt-3 rounded-xl bg-white p-3.5 shadow-sm transition-shadow hover:shadow-md">
                <button className="w-full text-left font-medium break-words whitespace-pre-wrap after:absolute after:inset-0" onClick={() => setOpenId(card.id)}>{card.text}</button>
                <p className="mt-1 text-sm text-slate-500">{card.author}</p>
                <Votes linkCode={linkCode} card={card}>
                  {card.comments.length > 0 && <span className="ml-auto text-slate-600">{card.comments.length} comment{card.comments.length > 1 && 's'}</span>}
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
