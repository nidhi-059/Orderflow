import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool(); // reads the PG* variables
pool.on('error', (err) => console.error('Idle client error:', err));

export default pool;
