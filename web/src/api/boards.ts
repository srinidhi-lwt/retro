import { api } from './api';

export type Card = {
  id: number; columnId: number; text: string; author: string; createdAt: string;
  score: number; myVote: 1 | -1 | null;
  votes: { userId: number; author: string; value: 1 | -1; text: string }[];
};
export type Board = {
  id: number; name: string; creatorId: number; creator: string; createdAt: string; durationMin: number;
  endsAt: string | null; columns: { id: number; title: string }[];
  cards: Card[];
};

export const boardsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getBoard: build.query<Board, string>({
      query: (linkCode) => `/boards/${linkCode}`,
      providesTags: ['Board'],

    }),
    getBoards: build.query<{ linkCode: string; name: string; createdAt: string }[], number>({
      query: (limit) => `/boards?limit=${limit}`,
      providesTags: ['Board'],
    }),
    createBoard: build.mutation<{ linkCode: string }, { name: string; durationMin: number }>({
      query: (body) => ({ url: '/boards', method: 'POST', body }),
      invalidatesTags: ['Board'], // the new board appears in the list
    }),
    startTimer: build.mutation<{ endsAt: string }, string>({
      query: (linkCode) => ({ url: `/boards/${linkCode}/timer`, method: 'POST' }),
      invalidatesTags: ['Board'], // load the board again
    }),
    addTime: build.mutation<{ endsAt: string }, { linkCode: string; minutes: 5 | 10 }>({
      query: ({ linkCode, minutes }) => ({ url: `/boards/${linkCode}/timer`, method: 'PATCH', body: { minutes } }),
      invalidatesTags: ['Board'],
    }),
  }),
});

export const { useGetBoardQuery, useGetBoardsQuery, useCreateBoardMutation, useStartTimerMutation, useAddTimeMutation } = boardsApi;
