import { api } from './api';
import { boardsApi } from './boards';

const cardsApi = api.injectEndpoints({
  endpoints: (build) => ({
    addCard: build.mutation<{ id: number }, { linkCode: string; columnId: number; text: string }>({
      query: ({ linkCode, ...body }) => ({ url: `/boards/${linkCode}/cards`, method: 'POST', body }),
      invalidatesTags: (_result, error) => (error ? [] : ['Board']), // load the board again
    }),
    vote: build.mutation<void, { linkCode: string; cardId: number; value: 1 | -1 | null; comment: string }>({
      query: ({ linkCode, cardId, value, comment }) => ({
        url: `/boards/${linkCode}/cards/${cardId}/vote`,
        method: value ? 'PUT' : 'DELETE', // null removes the vote
        body: value ? { value, comment } : undefined,
      }),
      async onQueryStarted({ linkCode, cardId, value }, { dispatch, queryFulfilled }) {
        const change = dispatch(
          boardsApi.util.updateQueryData('getBoard', linkCode, (board) => {
            const card = board.cards.find((c) => c.id === cardId);
            if (!card) return;
            card.score += (value ?? 0) - (card.myVote ?? 0); // removing an upvote is -1
            card.myVote = value;
            board.cards.sort((a, b) => b.score - a.score || a.id - b.id); // highest first
          })
        );
        try { await queryFulfilled; } catch { change.undo(); } // failed, put it back
      },
      invalidatesTags: ['Board'], // also after an error, others may have changed it
    }),
  }),
});

export const { useAddCardMutation, useVoteMutation } = cardsApi;
