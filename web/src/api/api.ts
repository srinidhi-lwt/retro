import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Me', 'Board'],
  endpoints: () => ({}), // each file adds its own
});

export const errorText = (error: unknown) =>
  (error as { data?: { message?: string } }).data?.message ?? 'Cannot reach the server.';
