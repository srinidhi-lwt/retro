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
    <form className="space-y-5" action={() => { createBoard({ name, durationMin }); }}>
      <Input label="Board name" required maxLength={100} placeholder="Sprint 12" value={name} onChange={(e) => setName(e.target.value)} />
      <fieldset>
        <legend className="mb-2 font-medium">How many minutes?</legend>
        <div className="grid grid-cols-6 gap-2">
          {[10, 20, 30, 40, 50, 60].map((min) => (
            <button key={min} type="button" aria-pressed={min === durationMin} onClick={() => setDurationMin(min)}
              className="h-12 rounded-[14px] border-2 border-edge font-medium transition-colors hover:border-up aria-pressed:border-up aria-pressed:bg-up aria-pressed:text-white">{min}</button>
          ))}
        </div>
      </fieldset>
      <Button disabled={isLoading}>{isLoading ? 'Creating...' : 'Create board'}</Button>
      {error && <p role="alert" className="error">{errorText(error)}</p>}
      {data && <Link className="grid h-13 place-items-center rounded-full border-2 border-up-tint text-sm font-medium text-up transition-colors hover:bg-up-soft" to={`/boards/${data.linkCode}`}>Open board</Link>}
    </form>
  );
}
