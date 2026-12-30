import { pool } from '../shared/db';

export type User = { id: number; email: string; name: string | null };

export const findOrCreateUser = async (email: string) => {
  const { rows: [user] } = await pool.query<User>(
    `INSERT INTO users (email) VALUES ($1)
     ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
     RETURNING id, email, name`, // new or existing user
    [email]
  );
  return user;
};

export const renameUser = async (id: number, name: string) => {
  const { rows: [user] } = await pool.query<User>(
    'UPDATE users SET name = $1 WHERE id = $2 RETURNING id, email, name',
    [name, id]
  );
  return user;
};
