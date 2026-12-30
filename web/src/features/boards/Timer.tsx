import { useEffect, useState } from 'react';
import { useAddTimeMutation, useStartTimerMutation, type Board } from '../../api/boards';

type Props = { linkCode: string; board: Board; isCreator: boolean };

export default function Timer({ linkCode, board, isCreator }: Props) {
  const [start, { isLoading }] = useStartTimerMutation();
  const [addTime, { isLoading: adding }] = useAddTimeMutation();
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000); // every second
    return () => clearInterval(id);
  }, []);

  if (!board.endsAt) {
    return isCreator
      ? <button disabled={isLoading} className="h-10 rounded-full bg-up px-5 font-medium text-white transition-colors hover:bg-up-dark disabled:opacity-60" onClick={() => start(linkCode)}>Start {board.durationMin} min</button>
      : <span className="text-muted">Not started</span>;
  }
  const left = Math.max(0, Math.floor((Date.parse(board.endsAt) - now) / 1000)); // seconds
  if (!left) return <span className="rounded-full bg-down-soft px-4 py-1.5 font-medium text-down-dark">Time is up</span>;
  return (
    <div className="flex items-center gap-2">
      {isCreator && ([5, 10] as const).map((minutes) => (
        <button key={minutes} disabled={adding} aria-label={`Add ${minutes} minutes`} className="h-8 rounded-full bg-up-soft px-3 text-[13px] font-medium text-up transition-colors hover:bg-up-tint disabled:opacity-60" onClick={() => addTime({ linkCode, minutes })}>+{minutes}</button>
      ))}
      <span role="timer" className="ml-1 text-xl font-semibold tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
    </div>
  );
}
