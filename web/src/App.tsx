import { useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import BoardPage from './features/boards/BoardPage';
import CodeForm from './features/auth/CodeForm';
import CreateBoard from './features/boards/CreateBoard';
import EmailForm from './features/auth/EmailForm';
import NameForm from './features/auth/NameForm';
import { errorText } from './api/api';
import { useGetMeQuery, useLogoutMutation } from './api/auth';
import { Page, QuietButton } from './shared/ui';

export default function App() {
  const [email, setEmail] = useState('');
  const { data, isLoading } = useGetMeQuery();
  const user = data?.user;

  if (isLoading) return <Page><p>Loading...</p></Page>;
  if (user && !user.name) return <Page><NameForm /></Page>;
  if (user) return (
    <Routes>
      <Route path="/" element={<Home name={user.name} />} />
      <Route path="/boards/:linkCode" element={<BoardPage />} />
      <Route path="*" element={<Page><p>Page not found.</p><Link className="font-semibold text-violet-700 underline" to="/">Go home</Link></Page>} />
    </Routes>
  );
  if (email) return <Page><CodeForm email={email} /></Page>;
  return <Page><EmailForm onSent={setEmail} /></Page>;
}

function Home({ name }: { name: string | null }) {
  const [logout, { error }] = useLogoutMutation();
  const onLogout = async () => {
    const { error } = await logout();
    if (!error) window.location.reload(); // clears everything in memory
  };

  return (
    <Page>
      <p className="text-lg text-slate-600">Hello {name}</p>
      <CreateBoard />
      <div className="-ml-3"><QuietButton onClick={onLogout}>Log out</QuietButton></div>
      {error && <p role="alert" className="error">{errorText(error)}</p>}
    </Page>
  );
}
