import type { ComponentProps, ReactNode } from 'react';

export const Page = ({ children }: { children: ReactNode }) => (
  <main className="grid min-h-screen place-items-center bg-slate-100 p-4">
    <div className="w-full max-w-sm space-y-4 rounded-xl bg-white p-8 shadow">
      <h1 className="text-2xl font-bold">Retro</h1>
      {children}
    </div>
  </main>
);
export const Input = (props: ComponentProps<'input'>) => (
  <input className="w-full rounded-lg border border-slate-300 px-3 py-2" {...props} />
);
export const Button = (props: ComponentProps<'button'>) => (
  <button className="w-full rounded-lg bg-indigo-600 py-2 text-white hover:bg-indigo-700 disabled:opacity-50" {...props} />
);
