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

// Get categories
const getCategories = async (req, res) => {
    let conn;
    try {
        conn = await pool.getConnection();
        const categories = await conn.query('SELECT * FROM categories');
        
        // Convert BigInt to regular numbers
        const convertedCategories = convertBigInt(categories);
        
        res.json(convertedCategories);
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (conn) await conn.release();
    }
};

// Get user's expenses
const getExpenses = async (req, res) => {
    const user_id = req.user.userId;
    const { month, year } = req.query;

    let conn;
    try {
        conn = await pool.getConnection();
        
        let query = `
            SELECT e.*, c.name as category_name 
            FROM expenses e 
            JOIN categories c ON e.category_id = c.id 
            WHERE e.user_id = ?
        `;
        let params = [user_id];

        if (month && year) {
            query += ` AND MONTH(e.expense_date) = ? AND YEAR(e.expense_date) = ?`;
            params.push(month, year);
        }

        query += ' ORDER BY e.expense_date DESC';

        const expenses = await conn.query(query, params);
        
        // Convert BigInt to regular numbers
        const convertedExpenses = convertBigInt(expenses);
        
        res.json(convertedExpenses);
    } catch (error) {
        console.error('Get expenses error:', error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (conn) await conn.release();
    }
};

// Get monthly summary for charts
const getMonthlySummary = async (req, res) => {
    const user_id = req.user.userId;
    const { month, year } = req.query;

    let conn;
    try {
        conn = await pool.getConnection();
        
        const summary = await conn.query(
            `SELECT 
                c.name as category,
                SUM(e.amount) as total,
                COUNT(e.id) as count
             FROM expenses e
             JOIN categories c ON e.category_id = c.id
             WHERE e.user_id = ? 
             AND MONTH(e.expense_date) = ? 
             AND YEAR(e.expense_date) = ?
             GROUP BY c.id, c.name
             ORDER BY total DESC`,
            [user_id, month, year]
        );

        // Convert BigInt to regular numbers
        const convertedSummary = convertBigInt(summary);

        res.json(convertedSummary);
    } catch (error) {
        console.error('Monthly summary error:', error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (conn) await conn.release();
    }
};

// Add new expense
const addExpense = async (req, res) => {
    const { category_id, amount, description, expense_date } = req.body;
    const user_id = req.user.userId;

    let conn;
    try {
        // Validate input on backend (important!)
        if (!category_id || !amount || !expense_date) {
            return res.status(400).json({ error: 'Category, amount, and date are required' });
        }

        if (amount <= 0) {
            return res.status(400).json({ error: 'Amount must be positive' });
        }

        conn = await pool.getConnection();
        
        const result = await conn.query(
            `INSERT INTO expenses (user_id, category_id, amount, description, expense_date) 
             VALUES (?, ?, ?, ?, ?)`,
            [user_id, category_id, amount, description, expense_date]
        );

        const responseData = {
            message: 'Expense added successfully',
            expenseId: Number(result.insertId) // Convert BigInt to Number
        };

        res.status(201).json(responseData);
    } catch (error) {
        console.error('Add expense error:', error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (conn) await conn.release();
    }
};

module.exports = {
    addExpense,
    getExpenses,
    getMonthlySummary,
    getCategories
};