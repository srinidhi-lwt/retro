import type { ComponentProps, ReactNode } from 'react';

export const Page = ({ children }: { children: ReactNode }) => (
  <main className="grid min-h-screen bg-white lg:grid-cols-2">
    <Picture />
    <div className="grid place-items-center p-6">
      <div className="w-full max-w-sm space-y-5">
        <h1 className="text-4xl font-bold text-violet-900">Retro</h1>
        {children}
      </div>
    </div>
  </main>
);

const Picture = () => ( // a small board, only for decoration
  <div aria-hidden="true" className="hidden items-center justify-center gap-5 overflow-hidden bg-violet-100 lg:flex">
    <div className="w-36 -translate-y-10 space-y-3 rounded-2xl bg-emerald-200 p-3">
      <div className="h-20 rounded-xl bg-white" /><div className="h-14 rounded-xl bg-white" /><div className="h-24 rounded-xl bg-white" />
    </div>
    <div className="w-36 translate-y-10 space-y-3 rounded-2xl bg-amber-200 p-3">
      <div className="h-14 rounded-xl bg-white" /><div className="h-24 rounded-xl bg-white" />
    </div>
    <div className="w-36 -translate-y-2 space-y-3 rounded-2xl bg-sky-200 p-3">
      <div className="h-24 rounded-xl bg-white" /><div className="h-14 rounded-xl bg-white" />
    </div>
  </div>
);

export const Input = (props: ComponentProps<'input'>) => <input className="field" {...props} />;
export const Button = (props: ComponentProps<'button'>) => (
  <button className="w-full rounded-xl bg-violet-600 py-2.5 font-semibold text-white transition-colors hover:bg-violet-700 disabled:opacity-60" {...props} />
);
export const QuietButton = (props: ComponentProps<'button'>) => (
  <button className="rounded-lg px-3 py-1.5 font-semibold text-violet-700 transition-colors hover:bg-violet-100" {...props} />
);
