import { useRef, useState, type KeyboardEvent } from 'react';
import { errorText } from '../../api/api';
import { useAddCardMutation } from '../../api/cards';

export default function AddCard({ linkCode, columnId, className }: { linkCode: string; columnId: number; className: string }) {
  const [text, setText] = useState('');
  const [addCard, { error }] = useAddCardMutation();
  const sending = useRef(false);
  const add = async () => {
    if (sending.current) return; // Enter pressed twice
    sending.current = true;
    const { error } = await addCard({ linkCode, columnId, text });
    sending.current = false;
    if (!error) setText(''); // ready for the next card
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault(); // no new line
    e.currentTarget.form?.requestSubmit(); // send the form
  };

  return (
    <form action={() => { add(); }}>
      <textarea required maxLength={500} rows={1} enterKeyHint="send" aria-label="New card" placeholder="Type here, press Enter" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown}
        className={`field-sizing-content block max-h-60 min-h-12 w-full resize-none rounded-[14px] border-2 border-dashed bg-white px-4 py-3 text-base md:text-sm placeholder:text-muted focus-visible:border-solid focus-visible:outline-0 ${className}`} />
      {error && <p role="alert" className="error mt-2">{errorText(error)}</p>}
    </form>
  );
}
