import { useState } from 'react';
import { errorText } from '../../api/api';
import { useSendOtpMutation } from '../../api/auth';
import { Button, Input } from '../../shared/ui';

export default function EmailForm({ onSent }: { onSent: (email: string) => void }) {
  const [email, setEmail] = useState('');
  const [sendOtp, { isLoading, error }] = useSendOtpMutation();
  const send = async () => {
    const { error } = await sendOtp(email);
    if (!error) onSent(email); // tell App to show the next screen
  };

  return (
    <form className="space-y-4" action={() => { send(); }}>
      <Input type="email" required placeholder="Work email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Button disabled={isLoading}>{isLoading ? 'Sending...' : 'Send code'}</Button>
      {error && <p role="alert" className="error">{errorText(error)}</p>}
    </form>
  );
}
