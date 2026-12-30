import { useEffect, useState } from 'react';

export const useLocked = (endsAt?: string | null) => { // true once the time is up
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    const left = endsAt ? Date.parse(endsAt) - Date.now() : Infinity; // ms
    setLocked(left <= 0);
    if (left <= 0 || left === Infinity) return; // finished, or not started
    const id = setTimeout(() => setLocked(true), left);
    return () => clearTimeout(id); // time was added, or left the page
  }, [endsAt]);
  return locked;
};
