const Arrow = ({ d, className = '' }: { d: string; className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className={`shrink-0 ${className}`}><path d={d} /></svg>
);
type Props = { className?: string };
export const Up = (props: Props) => <Arrow d="M8 3.5L14 12H2z" {...props} />;
export const Down = (props: Props) => <Arrow d="M8 12.5L2 4h12z" {...props} />;

export const Chevron = ({ className = '' }: Props) => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`size-4 shrink-0 ${className}`}><path d="M3 5.5l5 5 5-5" /></svg>
);

export const Cross = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-4"><path d="M3 3l10 10M13 3L3 13" /></svg>
);

export const Logo = () => (
  <svg aria-hidden="true" viewBox="0 0 44 44" className="size-11 shrink-0">
    <rect x="2" y="12" width="22" height="22" rx="5" fill="#8fd9b6" />
    <rect x="11" y="6" width="22" height="22" rx="5" fill="#ffc48f" />
    <rect x="20" y="16" width="22" height="22" rx="5" fill="#8fc0f5" />
  </svg>
);
