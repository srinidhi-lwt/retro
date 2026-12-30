import { useRef, useState, type KeyboardEvent } from 'react';
import { errorText } from '../../api/api';
import { useAddCardMutation } from '../../api/cards';

export default function AddCard({ linkCode, columnId }: { linkCode: string; columnId: number }) {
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
    <form className="mt-3" action={() => { add(); }}>
      <textarea required maxLength={500} rows={2} enterKeyHint="send" placeholder="Add a card, then press Enter" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown}
        className="field field-sizing-content max-h-60 min-h-18 resize-none" />
      {error && <p role="alert" className="error mt-2">{errorText(error)}</p>}
    </form>
  );
}
