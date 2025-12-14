<script>
	import { onMount } from 'svelte';
	import { expensesAPI } from '$lib/api.js';
	import { monthlySummary, expenses } from '$lib/stores.js';
	
	let loading = true;
	let selectedYear = new Date().getFullYear();
	let reportType = 'monthly'; // 'monthly', 'category', 'trends'
	let annualData = [];
	let monthlyTrends = [];
	let categoryStats = [];
	
	// Generate available years dynamically (from 2020 to current year + 1)
	const currentYear = new Date().getFullYear();
	const availableYears = Array.from({ length: currentYear - 2024 + 1 }, (_, i) => 2025 + i);
	
	onMount(async () => {
		await loadAnnualReport();
	});
	
	async function loadAnnualReport() {
		loading = true;
		try {
			// Load data for all months of selected year
			const monthlyPromises = [];
			for (let month = 1; month <= 12; month++) {
				monthlyPromises.push(expensesAPI.getMonthlySummary(month, selectedYear));
			}
			
			const monthlyResults = await Promise.all(monthlyPromises);
			
			// Process monthly trends
			monthlyTrends = monthlyResults.map((result, index) => ({
				month: index + 1,
				monthName: new Date(selectedYear, index).toLocaleString('default', { month: 'short' }),
				total: result.data.reduce((sum, item) => sum + Number(item.total), 0),
				expenseCount: result.data.reduce((count, item) => count + item.count, 0)
			}));
			
			// Process category statistics
			const categoryMap = new Map();
			monthlyResults.forEach(result => {
				result.data.forEach(item => {
					if (categoryMap.has(item.category)) {
						const existing = categoryMap.get(item.category);
						existing.total += Number(item.total);
						existing.count += item.count;
					} else {
						categoryMap.set(item.category, {
							category: item.category,
							total: Number(item.total),
							count: item.count
						});
					}
				});
			});
			
			categoryStats = Array.from(categoryMap.values())
				.sort((a, b) => b.total - a.total);
				
			// Calculate annual total
			const annualTotal = monthlyTrends.reduce((sum, month) => sum + month.total, 0);
			const totalExpenses = monthlyTrends.reduce((sum, month) => sum + month.expenseCount, 0);
			
			annualData = {
				total: annualTotal,
				averageMonthly: annualTotal / 12,
				totalExpenses: totalExpenses,
				mostExpensiveMonth: monthlyTrends.reduce((max, month) => 
					month.total > max.total ? month : max, monthlyTrends[0]
				)
			};
			
		} catch (error) {
			console.error('Failed to load report:', error);
		} finally {
			loading = false;
		}
	}
	
	function getMonthName(monthNumber) {
		return new Date(selectedYear, monthNumber - 1).toLocaleString('default', { month: 'long' });
	}
	
	function formatCurrency(amount) {
		return new Intl.NumberFormat('en-IN', {
			style: 'currency',
			currency: 'INR',
			minimumFractionDigits: 0,
			maximumFractionDigits: 0
		}).format(amount);
	}
	
	function getProgressBarWidth(amount, maxAmount) {
		return Math.min((amount / maxAmount) * 100, 100);
	}
	
	function getTrendIcon(monthIndex) {
		if (monthIndex === 0) return '➡️';
		const current = monthlyTrends[monthIndex].total;
		const previous = monthlyTrends[monthIndex - 1].total;
		return current > previous ? '📈' : current < previous ? '📉' : '➡️';
	}
	
	// PDF Export Function
	function exportToPDF() {
		try {
			// Create a printable version
			const printWindow = window.open('', '_blank');
			printWindow.document.write(`
				<!DOCTYPE html>
				<html>
				<head>
					<title>Expense Report - ${selectedYear}</title>
					<style>
						body { 
							font-family: Arial, sans-serif; 
							margin: 40px; 
							line-height: 1.6;
							color: #333;
						}
						.header { 
							text-align: center; 
							border-bottom: 3px solid #4f46e5; 
							padding-bottom: 20px;
							margin-bottom: 30px;
						}
						.summary-cards {
							display: grid;
							grid-template-columns: repeat(2, 1fr);
							gap: 20px;
							margin-bottom: 30px;
						}
						.summary-card {
							background: linear-gradient(135deg, #667eea, #764ba2);
							color: white;
							padding: 20px;
							border-radius: 10px;
							text-align: center;
						}
						table {
							width: 100%;
							border-collapse: collapse;
							margin: 20px 0;
							box-shadow: 0 2px 5px rgba(0,0,0,0.1);
						}
						th, td {
							border: 1px solid #ddd;
							padding: 12px;
							text-align: left;
						}
						th {
							background-color: #f8fafc;
							font-weight: bold;
						}
						.footer {
							margin-top: 40px;
							text-align: center;
							font-size: 12px;
							color: #666;
							border-top: 1px solid #ddd;
							padding-top: 20px;
						}
					</style>
				</head>
				<body>
					<div class="header">
						<h1>Expense Tracker Report - ${selectedYear}</h1>
						<p>Generated on ${new Date().toLocaleDateString()}</p>
					</div>
					
					<div class="summary-cards">
						<div class="summary-card">
							<h3>Annual Total</h3>
							<h2>${formatCurrency(annualData.total)}</h2>
						</div>
						<div class="summary-card">
							<h3>Monthly Average</h3>
							<h2>${formatCurrency(annualData.averageMonthly)}</h2>
						</div>
						<div class="summary-card">
							<h3>Total Expenses</h3>
							<h2>${annualData.totalExpenses}</h2>
						</div>
						<div class="summary-card">
							<h3>Peak Month</h3>
							<h2>${getMonthName(annualData.mostExpensiveMonth.month)}</h2>
						</div>
					</div>
					
					${reportType === 'monthly' ? `
						<h2>Monthly Spending Trends</h2>
						<table>
							<thead>
								<tr>
									<th>Month</th>
									<th>Amount</th>
									<th>Expenses</th>
									<th>% of Annual</th>
								</tr>
							</thead>
							<tbody>
								${monthlyTrends.map(month => `
									<tr>
										<td>${month.monthName}</td>
										<td>${formatCurrency(month.total)}</td>
										<td>${month.expenseCount}</td>
										<td>${((month.total / annualData.total) * 100).toFixed(1)}%</td>
									</tr>
								`).join('')}
							</tbody>
						</table>
					` : ''}
					
					${reportType === 'category' ? `
						<h2>Category Analysis</h2>
						<table>
							<thead>
								<tr>
									<th>Category</th>
									<th>Amount</th>
									<th>Expenses</th>
									<th>% of Total</th>
								</tr>
							</thead>
							<tbody>
								${categoryStats.map(category => `
									<tr>
										<td>${category.category}</td>
										<td>${formatCurrency(category.total)}</td>
										<td>${category.count}</td>
										<td>${((category.total / annualData.total) * 100).toFixed(1)}%</td>
									</tr>
								`).join('')}
							</tbody>
						</table>
					` : ''}
					
					<div class="footer">
						<p>Generated by Expense Tracker • ${new Date().toLocaleDateString()}</p>
					</div>
				</body>
				</html>
			`);
			
			printWindow.document.close();
			setTimeout(() => {
				printWindow.print();
			}, 500);
			
		} catch (error) {
			console.error('PDF export failed:', error);
			alert('Failed to generate PDF. Please try again.');
		}
	}
	
	// Excel Export Function
	function exportToExcel() {
		try {
			// Create CSV content
			let csvContent = "Expense Tracker Report," + selectedYear + "\\n\\n";
			
			// Add annual summary
			csvContent += "ANNUAL SUMMARY\\n";
			csvContent += "Metric,Value\\n";
			csvContent += `Total Spent,${annualData.total}\\n`;
			csvContent += `Monthly Average,${annualData.averageMonthly}\\n`;
			csvContent += `Total Expenses,${annualData.totalExpenses}\\n`;
			csvContent += `Peak Month,${getMonthName(annualData.mostExpensiveMonth.month)}\\n\\n`;
			
			// Add report data
			if (reportType === 'monthly') {
				csvContent += "MONTHLY TRENDS\\n";
				csvContent += "Month,Amount,Number of Expenses,% of Annual\\n";
				monthlyTrends.forEach(month => {
					csvContent += `${month.monthName},${month.total},${month.expenseCount},${((month.total / annualData.total) * 100).toFixed(1)}%\\n`;
				});
			} else if (reportType === 'category') {
				csvContent += "CATEGORY ANALYSIS\\n";
				csvContent += "Category,Amount,Number of Expenses,% of Total\\n";
				categoryStats.forEach(category => {
					csvContent += `${category.category},${category.total},${category.count},${((category.total / annualData.total) * 100).toFixed(1)}%\\n`;
				});
			}
			
			csvContent += `\\n\\nGenerated on,${new Date().toLocaleDateString()}\\n`;
			csvContent += "Generated by,Expense Tracker";
			
			// Create and download file
			const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
			const link = document.createElement('a');
			const url = URL.createObjectURL(blob);
			
			link.setAttribute('href', url);
			link.setAttribute('download', `expense-report-${selectedYear}-${reportType}.csv`);
			link.style.visibility = 'hidden';
			
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			
		} catch (error) {
			console.error('Excel export failed:', error);
			alert('Failed to export Excel file. Please try again.');
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-8 px-4 sm:px-6 lg:px-8">
	<div class="max-w-7xl mx-auto">
		<!-- Header -->
		<div class="mb-12 text-center">
			<h1 class="text-5xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent mb-4">
				Advanced Analytics
			</h1>
			<p class="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
				Deep insights into your spending patterns, trends, and financial behavior
			</p>
		</div>

		<!-- Report Controls -->
		<div class="mb-8 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 dark:border-slate-700/60 p-6">
			<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
				<div class="flex-1">
					<label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
						📅 Select Year
					</label>
					<div class="flex flex-wrap gap-3">
						{#each availableYears as year}
							<button
								on:click={() => { selectedYear = year; loadAnnualReport(); }}
								class="px-6 py-3 rounded-xl font-semibold transition-all duration-200 border-2 {selectedYear === year 
									? 'bg-blue-500 border-blue-500 text-white shadow-lg transform scale-105' 
									: 'bg-white/50 dark:bg-slate-700/50 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400'}"
							>
								{year}
							</button>
						{/each}
					</div>
				</div>
				
				<div class="flex-1">
					<label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
						📋 Report Type
					</label>
					<div class="flex flex-wrap gap-3">
						<button
							on:click={() => reportType = 'monthly'}
							class="px-6 py-3 rounded-xl font-semibold transition-all duration-200 border-2 {reportType === 'monthly' 
								? 'bg-purple-500 border-purple-500 text-white shadow-lg transform scale-105' 
								: 'bg-white/50 dark:bg-slate-700/50 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-purple-400 dark:hover:border-purple-500 hover:text-purple-600 dark:hover:text-purple-400'}"
						>
							📅 Monthly Trends
						</button>
						<button
							on:click={() => reportType = 'category'}
							class="px-6 py-3 rounded-xl font-semibold transition-all duration-200 border-2 {reportType === 'category' 
								? 'bg-green-500 border-green-500 text-white shadow-lg transform scale-105' 
								: 'bg-white/50 dark:bg-slate-700/50 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-green-400 dark:hover:border-green-500 hover:text-green-600 dark:hover:text-green-400'}"
						>
							📊 Category Analysis
						</button>
					</div>
				</div>
			</div>
		</div>

		{#if loading}
			<!-- Loading State -->
			<div class="flex justify-center items-center h-96">
				<div class="text-center">
					<div class="animate-spin rounded-full h-20 w-20 border-4 border-purple-200 border-t-purple-600 dark:border-slate-700 dark:border-t-purple-500 mx-auto mb-6"></div>
					<p class="text-slate-600 dark:text-slate-400 font-semibold text-lg">Crunching your financial data...</p>
					<p class="text-slate-500 dark:text-slate-500 text-sm mt-2">Analyzing {selectedYear} spending patterns</p>
				</div>
			</div>
		{:else}
			<!-- Annual Summary Cards -->
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
				<div class="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-xl p-6 text-white transform hover:scale-105 transition-all duration-300">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-blue-100 text-sm font-medium mb-2">Annual Total</p>
							<p class="text-2xl font-bold">{formatCurrency(annualData.total)}</p>
						</div>
						<div class="text-3xl opacity-90">💰</div>
					</div>
					<div class="mt-4 pt-4 border-t border-blue-400/30">
						<p class="text-blue-100 text-xs">Total spent in {selectedYear}</p>
					</div>
				</div>
				
				<div class="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-xl p-6 text-white transform hover:scale-105 transition-all duration-300">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-green-100 text-sm font-medium mb-2">Monthly Average</p>
							<p class="text-2xl font-bold">{formatCurrency(annualData.averageMonthly)}</p>
						</div>
						<div class="text-3xl opacity-90">📅</div>
					</div>
					<div class="mt-4 pt-4 border-t border-green-400/30">
						<p class="text-green-100 text-xs">Average per month</p>
					</div>
				</div>
				
				<div class="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-xl p-6 text-white transform hover:scale-105 transition-all duration-300">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-purple-100 text-sm font-medium mb-2">Total Expenses</p>
							<p class="text-2xl font-bold">{annualData.totalExpenses}</p>
						</div>
						<div class="text-3xl opacity-90">📋</div>
					</div>
					<div class="mt-4 pt-4 border-t border-purple-400/30">
						<p class="text-purple-100 text-xs">Number of transactions</p>
					</div>
				</div>
				
				<div class="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl shadow-xl p-6 text-white transform hover:scale-105 transition-all duration-300">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-amber-100 text-sm font-medium mb-2">Peak Month</p>
							<p class="text-2xl font-bold">{getMonthName(annualData.mostExpensiveMonth.month)}</p>
						</div>
						<div class="text-3xl opacity-90">🎯</div>
					</div>
					<div class="mt-4 pt-4 border-t border-amber-400/30">
						<p class="text-amber-100 text-xs">Highest spending month</p>
					</div>
				</div>
			</div>

			{#if reportType === 'monthly'}
				<!-- Monthly Trends Report -->
				<div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 dark:border-slate-700/60 overflow-hidden mb-8">
					<div class="px-6 py-4 border-b border-slate-200/60 dark:border-slate-700/60">
						<h3 class="text-xl font-semibold text-slate-800 dark:text-slate-200 flex items-center">
							<span class="w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mr-3"></span>
							Monthly Spending Trends - {selectedYear}
						</h3>
					</div>
					<div class="p-6">
						<div class="space-y-6">
							{#each monthlyTrends as month, index}
								{#if month.total > 0}
									<div class="group p-6 bg-slate-50/50 dark:bg-slate-700/50 rounded-xl border border-slate-200/50 dark:border-slate-600/50 hover:bg-slate-100/70 dark:hover:bg-slate-600/50 transition-all duration-200">
										<div class="flex items-center justify-between mb-4">
											<div class="flex items-center space-x-4">
												<div class="text-2xl">{getTrendIcon(index)}</div>
												<div>
													<h4 class="font-bold text-slate-800 dark:text-slate-200 text-lg">{month.monthName}</h4>
													<p class="text-slate-600 dark:text-slate-400 text-sm">{month.expenseCount} expenses</p>
												</div>
											</div>
											<div class="text-right">
												<p class="text-2xl font-bold text-slate-800 dark:text-slate-200">{formatCurrency(month.total)}</p>
												<p class="text-slate-600 dark:text-slate-400 text-sm">
													{((month.total / annualData.total) * 100).toFixed(1)}% of annual
												</p>
											</div>
										</div>
										<div class="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-3">
											<div 
												class="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-1000 ease-out"
												style="width: {getProgressBarWidth(month.total, annualData.mostExpensiveMonth.total)}%"
											></div>
										</div>
									</div>
								{:else}
									<div class="group p-6 bg-slate-50/30 dark:bg-slate-700/30 rounded-xl border border-slate-200/30 dark:border-slate-600/30 text-center">
										<div class="text-3xl mb-3">📝</div>
										<p class="text-slate-600 dark:text-slate-400 font-medium">No expenses in {month.monthName}</p>
									</div>
								{/if}
							{/each}
						</div>
					</div>
				</div>
			{/if}

			{#if reportType === 'category'}
				<!-- Category Analysis Report -->
				<div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
					<div class="px-6 py-4 border-b border-slate-200/60 dark:border-slate-700/60">
						<h3 class="text-xl font-semibold text-slate-800 dark:text-slate-200 flex items-center">
							<span class="w-3 h-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full mr-3"></span>
							Category Spending Analysis - {selectedYear}
						</h3>
					</div>
					<div class="p-6">
						<div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
							<!-- Category List -->
							<div class="space-y-6">
								{#each categoryStats as category, index}
									<div class="group p-6 bg-slate-50/50 dark:bg-slate-700/50 rounded-xl border border-slate-200/50 dark:border-slate-600/50 hover:bg-slate-100/70 dark:hover:bg-slate-600/50 transition-all duration-200">
										<div class="flex items-center justify-between mb-4">
											<div class="flex items-center space-x-4">
												<div class="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
													{category.category.charAt(0)}
												</div>
												<div>
													<h4 class="font-bold text-slate-800 dark:text-slate-200">{category.category}</h4>
													<p class="text-slate-600 dark:text-slate-400 text-sm">{category.count} expenses</p>
												</div>
											</div>
											<div class="text-right">
												<p class="text-xl font-bold text-slate-800 dark:text-slate-200">{formatCurrency(category.total)}</p>
												<p class="text-slate-600 dark:text-slate-400 text-sm">
													{((category.total / annualData.total) * 100).toFixed(1)}%
												</p>
											</div>
										</div>
										<div class="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-2">
											<div 
												class="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full transition-all duration-1000 ease-out"
												style="width: {getProgressBarWidth(category.total, categoryStats[0].total)}%"
											></div>
										</div>
									</div>
								{/each}
							</div>
							
							<!-- Insights Panel -->
							<div class="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 text-white">
								<h4 class="text-lg font-bold mb-4 flex items-center">
									<span class="text-2xl mr-3">💡</span>
									Spending Insights
								</h4>
								<div class="space-y-4">
									{#if categoryStats.length > 0}
										<div class="p-4 bg-white/10 rounded-lg">
											<p class="font-semibold text-blue-300">Top Category</p>
											<p class="text-2xl font-bold mt-1">{categoryStats[0].category}</p>
											<p class="text-blue-200 text-sm">{(categoryStats[0].total / annualData.total * 100).toFixed(1)}% of total spending</p>
										</div>
										
										<div class="p-4 bg-white/10 rounded-lg">
											<p class="font-semibold text-green-300">Distribution</p>
											<p class="text-lg font-bold mt-1">{categoryStats.length} categories</p>
											<p class="text-green-200 text-sm">Active spending categories</p>
										</div>
										
										<div class="p-4 bg-white/10 rounded-lg">
											<p class="font-semibold text-purple-300">Average per Category</p>
											<p class="text-lg font-bold mt-1">{formatCurrency(annualData.total / categoryStats.length)}</p>
											<p class="text-purple-200 text-sm">Mean spending per category</p>
										</div>
									{:else}
										<div class="text-center py-8">
											<div class="text-4xl mb-3">📊</div>
											<p class="text-slate-300">No category data available</p>
											<p class="text-slate-400 text-sm mt-2">Start adding expenses to see insights</p>
										</div>
									{/if}
								</div>
							</div>
						</div>
					</div>
				</div>
			{/if}

			<!-- Export Section - NOW WORKING -->
			<div class="mt-8 bg-gradient-to-r from-purple-500 to-blue-600 rounded-2xl shadow-xl p-8 text-white text-center">
				<h3 class="text-2xl font-bold mb-3">Export Your Reports</h3>
				<p class="text-purple-100 mb-6 max-w-2xl mx-auto">
					Download detailed reports for financial planning, tax purposes, or personal analysis
				</p>
				<div class="flex flex-wrap justify-center gap-4">
					<button 
						on:click={exportToPDF}
						class="px-8 py-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl font-semibold transition-all duration-200 hover:scale-105 border border-white/30"
					>
						📥 Download PDF Report
					</button>
					
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	:global(.dark) {
		color-scheme: dark;
	}
	
	/* Smooth scrolling and transitions */
	html {
		scroll-behavior: smooth;
	}
	
	/* Custom animations */
	@keyframes fadeInUp {
		from {
			opacity: 0;
			transform: translateY(30px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	.fade-in-up {
		animation: fadeInUp 0.6s ease-out;
	}
</style>