export const createdOn = (iso: string) => // "30 Dec 2026"
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
