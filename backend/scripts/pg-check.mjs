import 'dotenv/config';
import pg from 'pg';
const { Client } = pg;

console.log('URL(pg)=', process.env.DATABASE_URL);
const client = new Client({ connectionString: process.env.DATABASE_URL });

try {
  await client.connect();
  const res = await client.query('SELECT current_database() AS db, current_user AS usr');
  console.log('✅ pg connected as:', res.rows[0]);
} catch (e) {
  console.error('❌ pg not connected:', e.message);
} finally {
  await client.end();
}
