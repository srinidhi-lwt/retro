import { useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import BoardPage from './features/boards/BoardPage';
import CodeForm from './features/auth/CodeForm';
import CreateBoard from './features/boards/CreateBoard';
import EmailForm from './features/auth/EmailForm';
import NameForm from './features/auth/NameForm';
import { errorText } from './api/api';
import { useGetMeQuery, useLogoutMutation } from './api/auth';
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
  return <Page title="Log in with your work email"><EmailForm onSent={setEmail} /></Page>;
}

function Home({ name }: { name: string | null }) {
  const [logout, { error }] = useLogoutMutation();
  const onLogout = async () => {
    const { error } = await logout();
    if (!error) window.location.reload(); // clears everything in memory
  };

  return (
    <Page title={`Hello ${name}, start a board`} side={<Preview />} corner={<button className="h-11 font-medium text-up hover:underline" onClick={onLogout}>Log out</button>}>
      <CreateBoard />
      {error && <p role="alert" className="error">{errorText(error)}</p>}
    </Page>
  );
}

const Preview = () => ( // an empty board, only for decoration
  <div className="grid grid-cols-3 gap-3 text-sm leading-snug font-medium">
    <div className="h-72 rounded-[18px] bg-[#cdf0de] px-3 py-4 text-[#17694a]">What went well</div>
    <div className="h-72 rounded-[18px] bg-[#ffdfc2] px-3 py-4 text-down-dark">What needs improvement</div>
    <div className="h-72 rounded-[18px] bg-[#cde3fc] px-3 py-4 text-up">Action items</div>
  </div>
);
