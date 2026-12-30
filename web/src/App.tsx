import { useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import BoardPage from './features/boards/BoardPage';
import CodeForm from './features/auth/CodeForm';
import CreateBoard from './features/boards/CreateBoard';
import EmailForm from './features/auth/EmailForm';
import NameForm from './features/auth/NameForm';
import { errorText } from './api/api';
import { useGetMeQuery, useLogoutMutation } from './api/auth';
import { useGetBoardsQuery } from './api/boards';
import { createdOn } from './shared/date';
import { Chevron } from './shared/icons';
import { Page } from './shared/ui';

export default function App() {
  const [email, setEmail] = useState('');
  const { data, isLoading } = useGetMeQuery();
  const user = data?.user;

  if (isLoading) return <Page><p className="text-muted">Loading...</p></Page>;
  if (user && !user.name) return <Page title="What's your name?"><NameForm /></Page>;
  if (user) return (
    <Routes>
      <Route path="/" element={<Home name={user.name} />} />
      <Route path="/boards/:linkCode" element={<BoardPage />} />
      <Route path="*" element={<Page title="Page not found."><Link className="font-medium text-up underline underline-offset-4" to="/">Go home</Link></Page>} />
    </Routes>
  );
  if (email) return <Page title="Check your email"><CodeForm email={email} /></Page>;
  return <Page title="Make your next sprint better."><EmailForm onSent={setEmail} /></Page>;
}

function Home({ name }: { name: string | null }) {
  const [limit, setLimit] = useState(5);
  const { data: boards = [], isFetching } = useGetBoardsQuery(limit);
  const [logout, { error }] = useLogoutMutation();
  const onLogout = async () => {
    const { error } = await logout();
    if (!error) window.location.reload(); // clears everything in memory
  };

  return (
    <Page title={`Hello ${name}, start a board`} side={<Preview />} corner={<button className="h-11 font-medium text-up hover:underline" onClick={onLogout}>Log out</button>}>
      <CreateBoard />
      {boards.length > 0 && (
        <section>
          <h2 className="mb-2 font-medium">Previous boards</h2>
          <div className="space-y-2">
            {boards.map((b) => (
              <Link key={b.linkCode} to={`/boards/${b.linkCode}`} className="flex min-h-12 items-center justify-between gap-3 rounded-[14px] bg-up-soft px-4 py-2 font-medium transition-colors hover:bg-up-tint">
                <span className="min-w-0 wrap-anywhere">{b.name}<span className="block text-xs font-normal text-muted">{createdOn(b.createdAt)}</span></span><Chevron className="-rotate-90 text-up" />
              </Link>
            ))}
          </div>
          {boards.length === limit && <button disabled={isFetching} className="mt-2 h-11 w-full font-medium text-up hover:underline" onClick={() => setLimit(limit + 5)}>See more</button>}
        </section>
      )}
      {error && <p role="alert" className="error">{errorText(error)}</p>}
    </Page>
  );
}

const Preview = () => ( // an empty board, only for decoration
  <div className="grid grid-cols-3 gap-3 text-sm leading-snug font-medium">
    <div className="h-72 rounded-[18px] border-2 border-white shadow-lg shadow-[#5b3a9e]/10 bg-[#cdf0de] px-3 py-4 text-[#17694a]">What went well</div>
    <div className="h-72 rounded-[18px] border-2 border-white shadow-lg shadow-[#5b3a9e]/10 bg-[#ffdfc2] px-3 py-4 text-down-dark">What needs improvement</div>
    <div className="h-72 rounded-[18px] border-2 border-white shadow-lg shadow-[#5b3a9e]/10 bg-[#cde3fc] px-3 py-4 text-up">Action items</div>
  </div>
);
