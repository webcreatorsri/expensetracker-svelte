<script>
	import { onMount } from 'svelte';
	import { expensesAPI } from '$lib/api.js';
	import { expenses, categories } from '$lib/stores.js';
	import { formatDate, formatDateForInput } from '$lib/utils.js';
	
	let loading = true;
	let showAddForm = false;
	let newExpense = {
		category_id: '',
		amount: '',
		description: '',
		expense_date: formatDateForInput(new Date())
	};
	
	onMount(async () => {
		await loadData();
	});
	
	async function loadData() {
		try {
			const currentDate = new Date();
			const [expensesResponse, categoriesResponse] = await Promise.all([
				expensesAPI.getExpenses(currentDate.getMonth() + 1, currentDate.getFullYear()),
				expensesAPI.getCategories()
			]);
			
			expenses.set(expensesResponse.data);
			categories.set(categoriesResponse.data);
		} catch (error) {
			console.error('Failed to load data:', error);
		} finally {
			loading = false;
		}
	}
	
	async function addExpense() {
		try {
			await expensesAPI.addExpense({
				...newExpense,
				amount: parseFloat(newExpense.amount)
			});
			
			// Reset form
			newExpense = {
				category_id: '',
				amount: '',
				description: '',
				expense_date: formatDateForInput(new Date())
			};
			
			showAddForm = false;
			await loadData();
			
		} catch (error) {
			console.error('Failed to add expense:', error);
			alert(error.response?.data?.error || 'Failed to add expense');
		}
	}
	
	function getCategoryName(categoryId) {
		const category = $categories.find(c => c.id === categoryId);
		return category ? category.name : 'Unknown';
	}
	
	function getCategoryColor(categoryId) {
		const colors = [
			'bg-blue-100 text-blue-800 border border-blue-200',
			'bg-green-100 text-green-800 border border-green-200', 
			'bg-yellow-100 text-yellow-800 border border-yellow-200',
			'bg-red-100 text-red-800 border border-red-200',
			'bg-purple-100 text-purple-800 border border-purple-200',
			'bg-pink-100 text-pink-800 border border-pink-200',
			'bg-indigo-100 text-indigo-800 border border-indigo-200'
		];
		return colors[categoryId % colors.length];
	}
</script>

<div class="py-6">
	<div class="flex justify-between items-center mb-8">
		<div>
			<h1 class="text-3xl font-bold text-gray-900">Manage Expenses</h1>
			<p class="text-gray-600">Add and view your expense records</p>
		</div>
		<button
			on:click={() => showAddForm = true}
			class="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center space-x-2"
		>
			<span>+</span>
			<span>Add Expense</span>
		</button>
	</div>

	<!-- Add Expense Form Modal -->
	{#if showAddForm}
		<div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
			<div class="bg-white rounded-lg max-w-md w-full p-6 shadow-xl">
				<div class="flex justify-between items-center mb-4">
					<h3 class="text-lg font-semibold text-gray-900">Add New Expense</h3>
					<button
						on:click={() => showAddForm = false}
						class="text-gray-400 hover:text-gray-600 text-xl"
					>
						×
					</button>
				</div>
				
				<form on:submit|preventDefault={addExpense}>
					<div class="space-y-4">
						<div>
							<label class="block text-sm font-medium mb-2 text-gray-700">Category</label>
							<select
								bind:value={newExpense.category_id}
								class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								required
							>
								<option value="">Select Category</option>
								{#each $categories as category}
									<option value={category.id}>{category.name}</option>
								{/each}
							</select>
						</div>
						
						<div>
							<label class="block text-sm font-medium mb-2 text-gray-700">Amount (₹)</label>
							<input
								type="number"
								step="0.01"
								min="0.01"
								bind:value={newExpense.amount}
								class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								placeholder="0.00"
								required
							/>
						</div>
						
						<div>
							<label class="block text-sm font-medium mb-2 text-gray-700">Description</label>
							<input
								type="text"
								bind:value={newExpense.description}
								class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								placeholder="What was this expense for?"
							/>
						</div>
						
						<div>
							<label class="block text-sm font-medium mb-2 text-gray-700">Date</label>
							<input
								type="date"
								bind:value={newExpense.expense_date}
								class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								required
							/>
						</div>
					</div>
					
					<div class="flex justify-end space-x-3 mt-6">
						<button
							type="button"
							on:click={() => showAddForm = false}
							class="px-4 py-2 bg-gray-100 text-gray-700 rounded-md font-medium hover:bg-gray-200 transition-colors"
						>
							Cancel
						</button>
						<button
							type="submit"
							class="px-4 py-2 bg-blue-500 text-white rounded-md font-medium hover:bg-blue-600 transition-colors"
						>
							Add Expense
						</button>
					</div>
				</form>
			</div>
		</div>
	{/if}

	<!-- Expenses List -->
	<div class="bg-white rounded-lg shadow overflow-hidden">
		<div class="px-6 py-4 border-b border-gray-200">
			<h3 class="text-lg font-semibold text-gray-900">Recent Expenses</h3>
			{#if !loading && $expenses.length > 0}
				<p class="text-sm text-gray-500 mt-1">
					Showing {$expenses.length} expense{$expenses.length === 1 ? '' : 's'}
				</p>
			{/if}
		</div>
		<div class="p-6">
			{#if loading}
				<div class="flex justify-center items-center h-32">
					<div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
				</div>
			{:else if $expenses.length === 0}
				<div class="text-center py-12 text-gray-500">
					<div class="text-4xl mb-4">📝</div>
					<p class="text-lg font-medium mb-2">No expenses yet</p>
					<p class="text-sm">Get started by adding your first expense above!</p>
				</div>
			{:else}
				<div class="space-y-3">
					{#each $expenses as expense (expense.id)}
						<div class="flex justify-between items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200">
							<div class="flex-1 min-w-0">
								<div class="font-semibold text-gray-900 truncate mb-1">
									{expense.description || 'No description provided'}
								</div>
								<div class="flex items-center space-x-3 text-sm text-gray-600">
									<span class="font-medium">{formatDate(expense.expense_date)}</span>
									<span>•</span>
									<span class="text-xs px-2 py-1 rounded-full {getCategoryColor(expense.category_id)} font-medium">
										{getCategoryName(expense.category_id)}
									</span>
								</div>
							</div>
							<div class="text-right flex-shrink-0 ml-4">
								<div class="font-bold text-lg text-gray-900">
									₹{parseFloat(expense.amount).toFixed(2)}
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>
