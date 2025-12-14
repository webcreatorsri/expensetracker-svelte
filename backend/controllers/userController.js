const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

// Helper function to convert BigInt to regular numbers
function convertBigInt(obj) {
    if (obj === null || obj === undefined) {
        return obj;
    }
    if (typeof obj === 'bigint') {
        return Number(obj);
    }
    if (Array.isArray(obj)) {
        return obj.map(convertBigInt);
    }
    if (typeof obj === 'object') {
        const newObj = {};
        for (const key in obj) {
            newObj[key] = convertBigInt(obj[key]);
        }
        return newObj;
    }
    return obj;
}

const register = async (req, res) => {
    console.log('Registration attempt:', req.body);
    
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    let conn;
    try {
        conn = await pool.getConnection();
        console.log('Database connection successful');
        
        // Check if user exists
        const existingUser = await conn.query(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({ error: 'Username or email already exists' });
        }

        // Hash password
        const saltRounds = 12;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Insert user
        const result = await conn.query(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, passwordHash]
        );

        console.log('User inserted with ID:', result.insertId);
        
        const responseData = {
            message: 'User registered successfully',
            userId: Number(result.insertId) // Convert BigInt to Number
        };
        
        res.status(201).json(responseData);
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error: ' + error.message });
    } finally {
        if (conn) await conn.release();
    }
};

const login = async (req, res) => {
    console.log('Login attempt:', req.body);
    
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    let conn;
    try {
        conn = await pool.getConnection();
        
        // Find user
        const users = await conn.query(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = users[0];

        // Verify password
        const passwordValid = await bcrypt.compare(password, user.password_hash);
        if (!passwordValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Convert user data to remove BigInt
        const convertedUser = convertBigInt(user);

        // Generate JWT token
        const token = jwt.sign(
            { userId: Number(user.id), username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        const responseData = {
            message: 'Login successful',
            token,
            user: {
                id: Number(user.id),
                username: user.username,
                email: user.email
            }
        };

        res.json(responseData);
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error: ' + error.message });
    } finally {
        if (conn) await conn.release();
    }
};

module.exports = { register, login };