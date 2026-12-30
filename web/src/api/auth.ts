import { api } from './api';

export type User = { id: number; email: string; name: string | null };

const authApi = api.injectEndpoints({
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
    logout: build.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
  }),
});

export const { useGetMeQuery, useSendOtpMutation, useVerifyOtpMutation, useSaveNameMutation, useLogoutMutation } = authApi;
