import { useState } from 'react';
import { Link, useParams } from 'react-router';
import AddCard from '../cards/AddCard';
import CardDialog from '../cards/CardDialog';
import { errorText } from '../../api/api';
import { useGetBoardQuery } from '../../api/boards';
import Timer from './Timer';
import { useLocked } from './useLocked';
import CardItem from '../cards/CardItem';
import { useGetMeQuery } from '../../api/auth';
import { createdOn } from '../../shared/date';
import { Chevron, Logo } from '../../shared/icons';
import { useLiveCards } from './useLiveCards';

// one look per column, in order: went well, needs improvement, action items
const LOOKS = [
  { hint: 'Keep doing these', column: 'bg-[#e1f6eb]', field: 'border-[#a5dfc3] focus-visible:border-[#17694a]', tag: 'text-[#17694a]' },
  { hint: 'These slowed us down', column: 'bg-[#ffeddc]', field: 'border-[#ffcb9c] focus-visible:border-down', tag: 'text-down-dark' },
  { hint: 'What we will do next', column: 'bg-[#e0eefd]', field: 'border-[#a9cff7] focus-visible:border-up', tag: 'text-up' },
];

export default function BoardPage() {
  const { linkCode = '' } = useParams(); // from the address
  const { currentData: board, error } = useGetBoardQuery(linkCode, { refetchOnMountOrArgChange: true }); // always fresh when we open it
  useLiveCards(linkCode, Boolean(board));
  const locked = useLocked(board?.endsAt);
  const myId = useGetMeQuery().data?.user.id; // from the cache, to show "You"
  const [openId, setOpenId] = useState<number | null>(null); // which card is open
  const openCard = board?.cards.find((card) => card.id === openId);
  const openColumn = board?.columns.findIndex((c) => c.id === openCard?.columnId) ?? 0;
  if (error) return <p role="alert" className="error m-6">{errorText(error)}</p>;
  if (!board) return <p className="p-6 text-muted">Loading...</p>;

  return (
    <main className="min-h-screen">
      <header className="flex flex-wrap items-center gap-4 px-4 pt-6 pb-5 sm:px-6">
        <Link to="/" aria-label="Home" title="Home" className="flex shrink-0 items-center gap-1 rounded-xl text-muted transition-colors hover:text-ink"><Chevron className="rotate-90" /><Logo /></Link>
        <div className="min-w-0 flex-1">
          <h1 className="min-w-0 text-xl font-semibold wrap-anywhere">{board.name}</h1>
          <p className="mt-0.5 text-[13px] text-muted wrap-anywhere">Created by {board.creator} · {createdOn(board.createdAt)}</p>
        </div>
        <div className="w-full shrink-0 sm:w-auto"><Timer linkCode={linkCode} board={board} isCreator={board.creatorId === myId} /></div>
      </header>
      <div className="grid grid-cols-1 items-start gap-4 px-4 pb-8 sm:px-6 md:grid-cols-3">
        {board.columns.map((c, i) => (
          <section key={c.id} className={`min-w-0 rounded-[20px] px-3.5 pt-5 pb-3.5 ${LOOKS[i].column}`}>
            <h2 className="px-1.5 text-base font-semibold">{c.title}</h2>
            <p className="mt-0.5 mb-3.5 px-1.5 text-[13px] text-[#4a5664]">{LOOKS[i].hint}</p>
            {!locked && <AddCard linkCode={linkCode} columnId={c.id} className={LOOKS[i].field} />}
            {board.cards.filter((card) => card.columnId === c.id).map((card) => (
              <CardItem key={card.id} locked={locked} linkCode={linkCode} card={card} myId={myId} onOpen={() => setOpenId(card.id)} />
            ))}
          </section>
        ))}
      </div>
      {openCard && (
        <CardDialog locked={locked} linkCode={linkCode} card={openCard} myId={myId} onClose={() => setOpenId(null)}
          column={<span className={`inline-block rounded-full px-3.5 py-1 text-xs font-medium ${LOOKS[openColumn].column} ${LOOKS[openColumn].tag}`}>{board.columns[openColumn].title}</span>} />
      )}
    </main>
  );
}
