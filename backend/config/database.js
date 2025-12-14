const mariadb = require('mariadb');
require('dotenv').config();

const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT) || 3306,
    connectionLimit: 5,
    acquireTimeout: 60000,
    timeout: 60000,
    bigIntAsNumber: true, // This converts BigInt to JavaScript numbers
    supportBigNumbers: true
});

// Test database connection
const testConnection = async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        console.log('✅ Database connected successfully');
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
    } finally {
        if (conn) conn.release();
    }
};

testConnection();

module.exports = pool;