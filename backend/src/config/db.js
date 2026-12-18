
const { Pool } = require('pg');
require('dotenv').config();

console.log(
    'DATABASE_URL terbaca:',
    Boolean(process.env.DATABASE_URL)
);

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false,
    },
});

pool.on('connect', () => {
    console.log('PostgreSQL connected to Neon!');
});

pool.on('error', (err) => {
    console.error('Unexpected database error:', err);
});

module.exports = pool;
