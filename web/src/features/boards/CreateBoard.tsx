import { useState } from 'react';
import { Link } from 'react-router';
import { errorText } from '../../api/api';
import { useCreateBoardMutation } from '../../api/boards';
import { Button, Input } from '../../shared/ui';

export default function CreateBoard() {
  const [name, setName] = useState('');
  const [durationMin, setDurationMin] = useState(30);
  const [createBoard, { data, isLoading, error }] = useCreateBoardMutation();

  return (
    <form className="space-y-4" action={() => { createBoard({ name, durationMin }); }}>
      <Input required maxLength={100} placeholder="Board name" value={name} onChange={(e) => setName(e.target.value)} />
      <select aria-label="Time" className="field" value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))}>
        {[10, 20, 30, 40, 50, 60].map((min) => <option key={min} value={min}>{min} minutes</option>)}
      </select>
      <Button disabled={isLoading}>{isLoading ? 'Creating...' : 'Create board'}</Button>
      {error && <p role="alert" className="error">{errorText(error)}</p>}
      {data && <Link className="block rounded-xl bg-emerald-100 py-2.5 text-center font-semibold text-emerald-900 hover:bg-emerald-200" to={`/boards/${data.linkCode}`}>Open board</Link>}
    </form>
  );
}
