// Date utility functions

// Format date for display
export function formatDate(dateString) {
    if (!dateString) return 'No date';
    
    try {
        let date;
        
        if (typeof dateString === 'string') {
            if (dateString.includes('T')) {
                date = new Date(dateString);
            } else if (dateString.includes('-')) {
                const [year, month, day] = dateString.split('-').map(Number);
                date = new Date(year, month - 1, day);
            } else {
                date = new Date(dateString);
            }
        } else if (dateString instanceof Date) {
            date = dateString;
        } else {
            return 'Invalid Date';
        }
        
        if (isNaN(date.getTime())) {
            return 'Invalid Date';
        }
        
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch (error) {
        console.error('Date formatting error:', error);
        return 'Date Error';
    }
}

// Format date for input fields (YYYY-MM-DD)
export function formatDateForInput(dateString) {
    if (!dateString) return new Date().toISOString().split('T')[0];
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            return new Date().toISOString().split('T')[0];
        }
        return date.toISOString().split('T')[0];
    } catch (error) {
        return new Date().toISOString().split('T')[0];
    }
}

// Get month name for dashboard
export function getMonthName(month, year) {
    const date = new Date(year, month - 1);
    return date.toLocaleString('default', { 
        month: 'long', 
        year: 'numeric' 
    });
}
