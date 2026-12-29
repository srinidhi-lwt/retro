import { useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import BoardPage from './BoardPage';
import CodeForm from './CodeForm';
import CreateBoard from './CreateBoard';
import EmailForm from './EmailForm';
import NameForm from './NameForm';
import { errorText, useGetMeQuery, useLogoutMutation } from './store';
import { Button, Page } from './ui';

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
      <Route path="*" element={<Page><p>Page not found.</p><Link to="/">Go home</Link></Page>} />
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
      <p>Hello {name}</p>
      <CreateBoard />
      <Button onClick={onLogout}>Log out</Button>
      {error && <p role="alert" className="text-red-600">{errorText(error)}</p>}
    </Page>
  );
}
