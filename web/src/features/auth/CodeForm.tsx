import { useState } from 'react';
import { errorText } from '../../api/api';
import { useVerifyOtpMutation } from '../../api/auth';
import { Button, Input } from '../../shared/ui';

export default function CodeForm({ email }: { email: string }) {
  const [code, setCode] = useState('');
  const [verifyOtp, { isLoading, error }] = useVerifyOtpMutation();

  return (
    <form className="space-y-4" action={() => { verifyOtp({ email, code }); }}>
      <p className="break-words text-slate-600">Code sent to {email}</p>
      <Input required placeholder="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
      <Button disabled={isLoading}>{isLoading ? 'Checking...' : 'Log in'}</Button>
      {error && <p role="alert" className="error">{errorText(error)}</p>}
    </form>
  );
}
