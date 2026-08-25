const { Pool } = require("pg");

const pool = new Pool({
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT) || 5432,
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "abhinav78",
    database: process.env.PGDATABASE || "priority_queue_db",
});

pool.initializeDatabase = async function initializeDatabase() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS queue_items (
            id TEXT PRIMARY KEY,
            priority INTEGER NOT NULL,
            value TEXT
        )
    `);
};

module.exports = pool;