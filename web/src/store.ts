import { configureStore } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export type User = { id: number; email: string; name: string | null };
export type Card = {
  id: number; columnId: number; text: string; author: string;
  score: number; myVote: 1 | -1 | null;
  comments: { userId: number; author: string; value: 1 | -1; text: string }[];
};
export type Board = {
  id: number; name: string; creatorId: number; durationMin: number;
  endsAt: string | null; columns: { id: number; title: string }[];
  cards: Card[];
};

export const retroApi = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Me', 'Board'],
  endpoints: (build) => ({
    getMe: build.query<{ user: User }, void>({
      query: () => '/auth/me',
      providesTags: ['Me'],
    }),
    sendOtp: build.mutation<void, string>({
      query: (email) => ({ url: '/auth/send-otp', method: 'POST', body: { email } }),
    }),
    verifyOtp: build.mutation<{ user: User }, { email: string; code: string }>({
      query: (body) => ({ url: '/auth/verify-otp', method: 'POST', body }),
      invalidatesTags: (_result, error) => (error ? [] : ['Me']), // logged in, ask who we are
    }),
    saveName: build.mutation<{ user: User }, string>({
      query: (name) => ({ url: '/auth/me', method: 'PATCH', body: { name } }),
      invalidatesTags: (_result, error) => (error ? [] : ['Me']), // only on success
    }),
    getBoard: build.query<Board, string>({
      query: (linkCode) => `/boards/${linkCode}`,
      providesTags: ['Board'],
      async onCacheEntryAdded(linkCode, { cacheDataLoaded, updateCachedData, cacheEntryRemoved }) {
        try { await cacheDataLoaded; } catch { return; } // no access, no call
        const ws = new WebSocket(`/api/live?board=${linkCode}`);
        ws.onmessage = (e) => {
          const card: Omit<Card, 'myVote'> = JSON.parse(e.data);
          updateCachedData((board) => {
            if (board.cards.some((c) => c.id === card.id)) return; // already here
            board.cards.push({ ...card, myVote: null });
            board.cards.sort((a, b) => b.score - a.score || a.id - b.id); // highest first
          });
        };
        await cacheEntryRemoved; // left the board
        ws.close();
      },
    }),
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
          retroApi.util.updateQueryData('getBoard', linkCode, (board) => {
            const card = board.cards.find((c) => c.id === cardId);
            if (!card) return;
            card.score += (value ?? 0) - (card.myVote ?? 0); // removing an upvote is -1
            card.myVote = value;
            board.cards.sort((a, b) => b.score - a.score || a.id - b.id); // highest first
          })
        );
        try { await queryFulfilled; } catch { change.undo(); } // failed, put it back
      },
      invalidatesTags: (_result, error) => (error ? [] : ['Board']),
    }),
    createBoard: build.mutation<{ linkCode: string }, { name: string; durationMin: number }>({
      query: (body) => ({ url: '/boards', method: 'POST', body }),
    }),
    logout: build.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
  }),
});

export const {
  useGetMeQuery, useSendOtpMutation, useVerifyOtpMutation, useSaveNameMutation, useLogoutMutation,
  useCreateBoardMutation, useGetBoardQuery, useAddCardMutation, useVoteMutation,
} = retroApi;
export const errorText = (error: unknown) =>
  (error as { data?: { message?: string } }).data?.message ?? 'Cannot reach the server.';

export const store = configureStore({
  reducer: { [retroApi.reducerPath]: retroApi.reducer }, // the cache lives here
  middleware: (getDefault) => getDefault().concat(retroApi.middleware),
});
