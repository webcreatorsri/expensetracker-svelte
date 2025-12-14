<script>
    import { onMount } from 'svelte';
    import { expensesAPI } from '$lib/api.js';
    import { categories, expenses } from '$lib/stores.js';
    
    let loading = true;
    let categoryExpenses = new Map(); // Store expenses by category
    
    onMount(async () => {
        await loadData();
    });
    
    async function loadData() {
        try {
            const currentDate = new Date();
            const [categoriesResponse, expensesResponse] = await Promise.all([
                expensesAPI.getCategories(),
                expensesAPI.getExpenses(currentDate.getMonth() + 1, currentDate.getFullYear())
            ]);
            
            categories.set(categoriesResponse.data);
            expenses.set(expensesResponse.data);
            
            // Group expenses by category
            const expensesByCategory = new Map();
            
            // Initialize all categories
            categoriesResponse.data.forEach(category => {
                expensesByCategory.set(category.id, {
                    category: category,
                    expenses: [],
                    total: 0
                });
            });
            
            // Add expenses to their categories
            expensesResponse.data.forEach(expense => {
                if (expensesByCategory.has(expense.category_id)) {
                    const categoryData = expensesByCategory.get(expense.category_id);
                    categoryData.expenses.push(expense);
                    categoryData.total += Number(expense.amount);
                }
            });
            
            categoryExpenses = expensesByCategory;
            
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            loading = false;
        }
    }
    
    function formatCurrency(amount) {
        return '₹' + Number(amount).toFixed(2);
    }
    
    function formatDate(dateString) {
        if (!dateString) return 'Invalid date';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short'
            });
        } catch (error) {
            return 'Invalid date';
        }
    }
    
    function getCategoryColor(index) {
        const colors = [
            'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 
            'bg-red-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500'
        ];
        return colors[index % colors.length];
    }
</script>

<div class="py-6">
    <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Expense Categories</h1>
        <p class="text-gray-600">View your expenses organized by categories</p>
    </div>

    {#if loading}
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
    {:else}
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each Array.from(categoryExpenses.values()) as categoryData, index}
                <div class="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                    <!-- Category Header -->
                    <div class="p-6 border-b">
                        <div class="flex items-center justify-between mb-4">
                            <div class="flex items-center space-x-3">
                                <div class="w-12 h-12 {getCategoryColor(index)} rounded-xl flex items-center justify-center text-white font-bold text-lg">
                                    {categoryData.category.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 class="text-xl font-semibold text-gray-900">
                                        {categoryData.category.name}
                                    </h3>
                                    <p class="text-gray-500 text-sm">
                                        {categoryData.expenses.length} {categoryData.expenses.length === 1 ? 'expense' : 'expenses'}
                                    </p>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Total Amount -->
                        <div class="text-center">
                            <p class="text-sm text-gray-600">Total Spent</p>
                            <p class="text-2xl font-bold text-gray-900">
                                {formatCurrency(categoryData.total)}
                            </p>
                        </div>
                    </div>

                    <!-- Expenses List -->
                    <div class="max-h-64 overflow-y-auto">
                        {#if categoryData.expenses.length === 0}
                            <div class="p-4 text-center text-gray-500">
                                <p>No expenses in this category</p>
                                <p class="text-sm mt-1">Add expenses to see them here</p>
                            </div>
                        {:else}
                            <div class="divide-y">
                                {#each categoryData.expenses as expense}
                                    <div class="p-4 hover:bg-gray-50 transition-colors">
                                        <div class="flex justify-between items-start mb-2">
                                            <div class="flex-1">
                                                <p class="font-medium text-gray-900 text-sm">
                                                    {expense.description || 'No description'}
                                                </p>
                                                <p class="text-xs text-gray-500">
                                                    {formatDate(expense.expense_date)}
                                                </p>
                                            </div>
                                            <div class="text-right">
                                                <p class="font-semibold text-gray-900">
                                                    ₹{expense.amount}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                {/each}
                            </div>
                        {/if}
                    </div>

                    <!-- Quick Action -->
                    <div class="p-4 bg-gray-50">
                        <a 
                            href="/dashboard/expenses" 
                            class="block w-full bg-blue-500 hover:bg-blue-600 text-white text-center py-2 px-4 rounded-lg font-medium transition-colors"
                        >
                            Add Expense
                        </a>
                    </div>
                </div>
            {/each}
        </div>

        
    {/if}
</div>