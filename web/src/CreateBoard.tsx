import { useState } from 'react';
import { Link } from 'react-router';
import { errorText, useCreateBoardMutation } from './store';
import { Button, Input } from './ui';

export default function CreateBoard() {
  const [name, setName] = useState('');
  const [durationMin, setDurationMin] = useState(30);
  const [createBoard, { data, isLoading, error }] = useCreateBoardMutation();

  return (
    <form className="space-y-4" action={() => { createBoard({ name, durationMin }); }}>
      <Input required maxLength={100} placeholder="Board name" value={name} onChange={(e) => setName(e.target.value)} />
      <select aria-label="Time" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))}>
        {[10, 20, 30, 40, 50, 60].map((min) => <option key={min} value={min}>{min} minutes</option>)}
      </select>
      <Button disabled={isLoading}>{isLoading ? 'Creating...' : 'Create board'}</Button>
      {error && <p role="alert" className="text-red-600">{errorText(error)}</p>}
      {data && <Link className="text-indigo-600 underline" to={`/boards/${data.linkCode}`}>Open board</Link>}
    </form>
  );
}
