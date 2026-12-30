import type { Card } from '../../api/boards';

export const splitVotes = (card: Card, myId?: number) => { // upvotes and downvotes, mine first
  const votes = card.votes
    .map((v) => (v.userId === myId ? { ...v, author: 'You' } : v))
    .sort((a, b) => Number(b.userId === myId) - Number(a.userId === myId));
  return { ups: votes.filter((v) => v.value === 1), downs: votes.filter((v) => v.value === -1) };
};

const short = (name: string) => { // first name only, cut if still long
  const first = [...name.split(' ')[0]];
  return first.length > 12 ? first.slice(0, 11).join('') + '…' : first.join('');
};

export const names = (votes: Card['votes']) => { // "Meena and 3 others"
  const n = votes.map((v) => short(v.author));
  return n.length < 3 ? n.join(' and ') : `${n[0]} and ${n.length - 1} others`;
};
