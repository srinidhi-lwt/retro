import { Pool, type PoolClient } from 'pg';

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export const transaction = async <T>(work: (client: PoolClient) => Promise<T>) => {
  const client = await pool.connect(); // one connection for all the queries
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT'); // save everything
    return result;
  } catch (err) {
    await client.query('ROLLBACK'); // undo everything
    throw err;
  } finally {
    client.release(); // give the connection back
  }
};
