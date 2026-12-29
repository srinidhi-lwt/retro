const PUBLIC_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'outlook.com', 'hotmail.com',
  'live.com', 'icloud.com', 'proton.me', 'protonmail.com', 'aol.com',
]);

const TEST_EMAILS = new Set((process.env.TEST_EMAILS ?? '').split(',')); // exact addresses, not all of Gmail

export const isAllowedEmail = (email: string) =>
  TEST_EMAILS.has(email) || !PUBLIC_DOMAINS.has(email.split('@')[1]);
