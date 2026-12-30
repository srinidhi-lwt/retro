import type { ComponentProps, ReactNode } from 'react';
import { Logo } from './icons';

type PageProps = { title?: string; corner?: ReactNode; side?: ReactNode; children: ReactNode };
export const Page = ({ title, corner, side = <Steps />, children }: PageProps) => (
  <div className="grid min-h-screen lg:grid-cols-2">
    <div aria-hidden="true" className="hidden content-center gap-4 bg-[#f3f8fd] px-20 py-12 lg:grid">{side}</div>
    <main className="grid content-center justify-items-center px-6 py-12">
      <div className="w-full max-w-[400px] min-w-0 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-3.5 text-lg font-semibold"><Logo />Retro</span>
          {corner}
        </div>
        {title && <h1 className="text-2xl font-semibold wrap-anywhere">{title}</h1>}
        {children}
      </div>
    </main>
  </div>
);

const STEPS = [ // the pictures beside the login form
  { text: 'Write what happened', look: 'bg-[#cdf0de] text-[#17694a]', d: 'M10 14h20v24H10zM15 21h10M15 28h6M22 36l2-7 14-14 5 5-14 14z' },
  { text: 'Vote on what matters', look: 'ml-8 bg-[#ffdfc2] text-down-dark', d: 'M6 10h40v32H6zM18 32V20M12 26l6-6 6 6M34 20v12M28 26l6 6 6-6' },
  { text: 'Leave with a plan', look: 'ml-16 bg-[#cde3fc] text-up', d: 'M9 6h34v40H9zM15 18l3 3 5-6M15 32l3 3 5-6M29 19h8M29 33h8' },
];
const Steps = () => STEPS.map((s) => (
  <div key={s.text} className={`flex max-w-[400px] items-center gap-5 rounded-[20px] px-6 py-5 ${s.look}`}>
    <svg viewBox="0 0 52 52" fill="#ffffff" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="size-13 shrink-0"><path d={s.d} /></svg>
    <span className="text-base font-medium text-ink">{s.text}</span>
  </div>
));

export const Input = ({ label, ...props }: ComponentProps<'input'> & { label: string }) => (
  <label className="block"><span className="mb-1.5 block font-medium">{label}</span><input className="field" {...props} /></label>
);
export const Button = (props: ComponentProps<'button'>) => (
  <button className="h-13 w-full rounded-full bg-up text-sm font-medium text-white transition-colors hover:bg-up-dark disabled:opacity-60" {...props} />
);
export const QuietButton = (props: ComponentProps<'button'>) => (
  <button className="h-12 rounded-full bg-quiet px-6 font-medium transition-colors hover:bg-[#e3eaf1]" {...props} />
);
export const Initial = ({ name, className = 'size-5 bg-[#e6ecf2] text-[10px] text-[#3d4a58]' }: { name: string; className?: string }) => (
  <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-semibold ${className}`}>{[...name][0]}</span>
);
