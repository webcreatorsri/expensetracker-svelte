<script>
	import { onMount } from 'svelte';
	import { expensesAPI } from '$lib/api.js';
	import { monthlySummary, expenses } from '$lib/stores.js';
	import { formatDate, getMonthName } from '$lib/utils.js';
	import ExpenseChart from '$lib/components/ExpenseChart.svelte';
	
	let currentDate = new Date();
	let currentMonth = currentDate.getMonth() + 1;
	let currentYear = currentDate.getFullYear();
	let loading = true;
	let totalExpenses = 0;
	let averageExpense = 0;
	let largestExpense = 0;
	let expenseCount = 0;
	
	onMount(async () => {
		await loadData();
	});
	
	async function loadData() {
		loading = true;
		try {
			const [summaryResponse, expensesResponse] = await Promise.all([
				expensesAPI.getMonthlySummary(currentMonth, currentYear),
				expensesAPI.getExpenses(currentMonth, currentYear)
			]);
			
			monthlySummary.set(summaryResponse.data);
			expenses.set(expensesResponse.data);
			
			// Calculate stats
			totalExpenses = summaryResponse.data.reduce((sum, item) => sum + Number(item.total), 0);
			expenseCount = expensesResponse.data.length;
			averageExpense = expenseCount > 0 ? totalExpenses / expenseCount : 0;
			largestExpense = expenseCount > 0 ? Math.max(...expensesResponse.data.map(e => Number(e.amount))) : 0;
			
		} catch (error) {
			console.error('Failed to load data:', error);
		} finally {
			loading = false;
		}
	}
	
	function changeMonth(direction) {
		if (direction === 'prev') {
			if (currentMonth === 1) {
				currentMonth = 12;
				currentYear--;
			} else {
				currentMonth--;
			}
		} else {
			if (currentMonth === 12) {
				currentMonth = 1;
				currentYear++;
			} else {
				currentMonth++;
			}
		}
		currentDate = new Date(currentYear, currentMonth - 1);
		loadData();
	}
	
	function getCategoryColor(index) {
		const colors = [
			'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500',
			'bg-purple-500', 'bg-pink-500', 'bg-indigo-500'
		];
		return colors[index % colors.length];
	}
</script>

<div class="py-6">
	<!-- Header -->
	<div class="mb-8">
		<h1 class="text-3xl font-bold text-gray-900">Expense Dashboard</h1>
		<p class="text-gray-600">Track and analyze your spending patterns</p>
	</div>

	<!-- Month Navigation -->
	<div class="mb-8 bg-white rounded-lg shadow p-6">
		<div class="flex items-center justify-between">
			<button
				on:click={() => changeMonth('prev')}
				class="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded font-medium text-gray-700 transition-colors"
			>
				<span>←</span>
				<span>Previous</span>
			</button>
			
			<div class="text-center">
				<h2 class="text-2xl font-bold text-gray-900">
					{getMonthName(currentMonth, currentYear)}
				</h2>
				<p class="text-sm text-gray-500 mt-1">
					{currentMonth}/{currentYear}
				</p>
			</div>
			
			<button
				on:click={() => changeMonth('next')}
				class="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded font-medium text-gray-700 transition-colors"
			>
				<span>Next</span>
				<span>→</span>
			</button>
		</div>
	</div>

	{#if loading}
		<div class="flex justify-center items-center h-64">
			<div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
		</div>
	{:else}
		<!-- Stats Cards -->
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
			<div class="bg-blue-500 rounded-lg shadow p-6 text-white">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-blue-100 text-sm font-medium">Total Spent</p>
						<p class="text-2xl font-bold mt-2">₹{totalExpenses.toFixed(2)}</p>
					</div>
					<div class="text-2xl">💰</div>
				</div>
			</div>
			
			<div class="bg-green-500 rounded-lg shadow p-6 text-white">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-green-100 text-sm font-medium">Total Expenses</p>
						<p class="text-2xl font-bold mt-2">{expenseCount}</p>
					</div>
					<div class="text-2xl">📊</div>
				</div>
			</div>
			
			<div class="bg-purple-500 rounded-lg shadow p-6 text-white">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-purple-100 text-sm font-medium">Average Expense</p>
						<p class="text-2xl font-bold mt-2">₹{averageExpense.toFixed(2)}</p>
					</div>
					<div class="text-2xl">📈</div>
				</div>
			</div>
			
			<div class="bg-orange-500 rounded-lg shadow p-6 text-white">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-orange-100 text-sm font-medium">Largest Expense</p>
						<p class="text-2xl font-bold mt-2">₹{largestExpense.toFixed(2)}</p>
					</div>
					<div class="text-2xl">🎯</div>
				</div>
			</div>
		</div>

		<!-- Chart and Summary -->
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
			<!-- Expense Chart -->
			<div class="bg-white rounded-lg shadow overflow-hidden">
				<div class="px-6 py-4 border-b">
					<h3 class="text-lg font-semibold text-gray-900">Expense Distribution</h3>
				</div>
				<div class="p-6">
					<ExpenseChart 
						data={$monthlySummary} 
						title={getMonthName(currentMonth, currentYear)} 
					/>
				</div>
			</div>

			<!-- Category Breakdown -->
			<div class="bg-white rounded-lg shadow overflow-hidden">
				<div class="px-6 py-4 border-b">
					<h3 class="text-lg font-semibold text-gray-900">Category Breakdown</h3>
				</div>
				<div class="p-6">
					<div class="space-y-4">
						{#each $monthlySummary as category, index}
							<div class="flex items-center justify-between">
								<div class="flex items-center space-x-3">
									<div class="w-3 h-3 rounded-full {getCategoryColor(index)}"></div>
									<span class="font-medium text-gray-900">{category.category}</span>
								</div>
								<div class="text-right">
									<div class="font-bold text-gray-900">₹{category.total}</div>
									<div class="text-sm text-gray-500">{category.count} {category.count === 1 ? 'expense' : 'expenses'}</div>
								</div>
							</div>
						{/each}
						{#if $monthlySummary.length === 0}
							<div class="text-center py-8 text-gray-500">
								<p>No expenses recorded for {getMonthName(currentMonth, currentYear)}.</p>
								<p class="text-sm mt-2">Start by adding your first expense!</p>
							</div>
						{/if}
					</div>
				</div>
			</div>
		</div>

		<!-- Recent Expenses and Quick Actions -->
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
			<!-- Recent Expenses -->
			<div class="bg-white rounded-lg shadow overflow-hidden">
				<div class="px-6 py-4 border-b">
					<h3 class="text-lg font-semibold text-gray-900">Recent Expenses</h3>
				</div>
				<div class="p-6">
					<div class="space-y-3">
						{#each $expenses.slice(0, 5) as expense}
							<div class="flex justify-between items-center p-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
								<div class="flex-1">
									<div class="font-medium text-gray-900 text-sm truncate">
										{expense.description || 'No description'}
									</div>
									<div class="text-xs text-gray-500 mt-1">
										{formatDate(expense.expense_date)}
									</div>
								</div>
								<div class="text-right">
									<div class="font-bold text-gray-900">₹{expense.amount}</div>
								</div>
							</div>
						{/each}
						{#if $expenses.length === 0}
							<div class="text-center py-4 text-gray-500 text-sm">
								No expenses yet
							</div>
						{:else if $expenses.length > 5}
							<div class="text-center pt-2">
								<a href="/dashboard/expenses" class="text-blue-500 hover:text-blue-600 text-sm font-medium">
									View all {$expenses.length} expenses →
								</a>
							</div>
						{/if}
					</div>
				</div>
			</div>

			<!-- Quick Actions -->
			<div class="bg-white rounded-lg shadow overflow-hidden">
				<div class="px-6 py-4 border-b">
					<h3 class="text-lg font-semibold text-gray-900">Quick Actions</h3>
				</div>
				<div class="p-6">
					<div class="space-y-4">
						<a 
							href="/dashboard/expenses" 
							class="block w-full bg-blue-500 hover:bg-blue-600 text-white text-center py-3 px-4 rounded-lg font-semibold transition-colors"
						>
							➕ Add New Expense
						</a>
					
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>
