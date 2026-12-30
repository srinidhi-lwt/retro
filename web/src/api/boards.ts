import { api } from './api';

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

export const boardsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getBoard: build.query<Board, string>({
      query: (linkCode) => `/boards/${linkCode}`,
      providesTags: ['Board'],

    }),
    createBoard: build.mutation<{ linkCode: string }, { name: string; durationMin: number }>({
      query: (body) => ({ url: '/boards', method: 'POST', body }),
    }),
  }),
});

export const { useGetBoardQuery, useCreateBoardMutation } = boardsApi;
