import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  user: 'admin',
  host: 'us-east-1.88fa8c5b-1c41-4d0e-a9a6-627b5168c492.aws.yugabyte.cloud',
  database: 'yugabyte',
  password: 'a0JlES7sQPAcrKX15y36Z1d8e1ly2j',
  port: 5433,
  ssl: {
    rejectUnauthorized: false
  },
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('connect', () => {
  console.log('Database pool: New client connected');
});

pool.on('error', (err) => {
  console.error(' Database pool error:', err.message);
});

pool.on('remove', () => {
  console.log(' Database pool: Client removed');
});

export default pool;
