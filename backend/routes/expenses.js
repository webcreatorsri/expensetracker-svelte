const express = require('express');
const { 
    addExpense, 
    getExpenses, 
    getMonthlySummary, 
    getCategories 
} = require('../controllers/expenseController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', addExpense);
router.get('/', getExpenses);
router.get('/summary', getMonthlySummary);
router.get('/categories', getCategories);

module.exports = router;