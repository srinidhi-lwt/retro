import nodemailer from 'nodemailer';

const { GMAIL_USER, GMAIL_APP_PASSWORD, NODE_ENV } = process.env;
const mailer = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
});

export const sendCode = async (email: string, code: string) => {
  if (!GMAIL_USER && NODE_ENV !== 'production') {
    console.log(`Code for ${email}: ${code}`); // no Gmail settings on this machine
    return;
  }
  await mailer.sendMail({
    from: GMAIL_USER, to: email, subject: 'Your Retro login code',
    text: `Your code is ${code}. It works for 5 minutes.`,
  });
};
