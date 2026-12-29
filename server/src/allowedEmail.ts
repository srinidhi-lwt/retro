const PUBLIC_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'outlook.com', 'hotmail.com',
  'live.com', 'icloud.com', 'proton.me', 'protonmail.com', 'aol.com',
]);

export const isAllowedEmail = (email: string) =>
  email === process.env.TEST_EMAIL || // one exact address, not all of Gmail
  !PUBLIC_DOMAINS.has(email.split('@')[1]);
