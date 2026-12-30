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
    <form className="space-y-5" action={() => { send(); }}>
      <Input label="Work email" type="email" required placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Button disabled={isLoading}>{isLoading ? 'Sending...' : 'Send code'}</Button>
      <p className="text-muted">We email you a 6-digit code. No password.</p>
      {error && <p role="alert" className="error">{errorText(error)}</p>}
    </form>
  );
}
