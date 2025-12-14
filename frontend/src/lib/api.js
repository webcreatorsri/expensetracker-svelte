import axios from "axios";

const API_BASE_URL = "http://localhost:3001/api";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
        config.headers.Authorization = "Bearer " + token;
    }
    return config;
});

// Format dates in responses
api.interceptors.response.use(
    (response) => {
        if (response.data && Array.isArray(response.data)) {
            response.data = response.data.map(item => {
                if (item.expense_date) {
                    item.expense_date = formatDateFromAPI(item.expense_date);
                }
                if (item.created_at) {
                    item.created_at = formatDateFromAPI(item.created_at);
                }
                return item;
            });
        }
        return response;
    },
    (error) => {
        console.error("API Error:", error.response?.data);
        return Promise.reject(error);
    }
);

// Helper function to format dates from API
function formatDateFromAPI(dateString) {
    if (!dateString) return null;
    
    try {
        // Handle different date formats from MySQL/API
        let date;
        
        if (typeof dateString === 'string') {
            if (dateString.includes('T')) {
                // ISO format: 2024-01-18T00:00:00.000Z
                date = new Date(dateString);
            } else if (dateString.includes('-')) {
                // YYYY-MM-DD format
                const [year, month, day] = dateString.split('-').map(Number);
                date = new Date(year, month - 1, day);
            } else {
                // Fallback - try direct parsing
                date = new Date(dateString);
            }
        } else if (dateString instanceof Date) {
            date = dateString;
        } else {
            console.warn('Unknown date format:', dateString);
            return new Date().toISOString().split('T')[0];
        }
        
        // Return in consistent YYYY-MM-DD format for display
        if (date && !isNaN(date.getTime())) {
            return date.toISOString().split('T')[0];
        } else {
            console.warn('Invalid date:', dateString);
            return new Date().toISOString().split('T')[0];
        }
    } catch (error) {
        console.error('Date formatting error:', error, 'Input:', dateString);
        return new Date().toISOString().split('T')[0];
    }
}

export const authAPI = {
    login: (credentials) => api.post("/auth/login", credentials),
    register: (userData) => api.post("/auth/register", userData)
};

export const expensesAPI = {
    addExpense: (expenseData) => api.post("/expenses", expenseData),
    getExpenses: (month, year) => api.get("/expenses?month=" + month + "&year=" + year),
    getMonthlySummary: (month, year) => api.get("/expenses/summary?month=" + month + "&year=" + year),
    getCategories: () => api.get("/expenses/categories")
};

export default api;
