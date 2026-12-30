import { configureStore } from '@reduxjs/toolkit';
import { api } from './api/api';

export const store = configureStore({
  reducer: { [api.reducerPath]: api.reducer }, // the cache lives here
  middleware: (getDefault) => getDefault().concat(api.middleware),
});
export type AppDispatch = typeof store.dispatch;
