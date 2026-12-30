import { useState } from 'react';
import { errorText } from '../../api/api';
import { useSaveNameMutation } from '../../api/auth';
import { Button, Input } from '../../shared/ui';

export default function NameForm() {
  const [name, setName] = useState('');
  const [saveName, { isLoading, error }] = useSaveNameMutation();

  return (
    <form className="space-y-5" action={() => { saveName(name); }}>
      <Input label="Your name" required maxLength={50} placeholder="Asha Sharma" value={name} onChange={(e) => setName(e.target.value)} />
      <Button disabled={isLoading}>{isLoading ? 'Saving...' : 'Continue'}</Button>
      {error && <p role="alert" className="error">{errorText(error)}</p>}
    </form>
  );
}
