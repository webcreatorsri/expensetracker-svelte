<script>
    import { onMount, onDestroy } from 'svelte';
    import { Chart, registerables } from 'chart.js';
    
    export let data = [];
    export let title = 'Expense Distribution';
    
    let chart;
    let canvas;
    
    onMount(() => {
        Chart.register(...registerables);
        renderChart();
    });
    
    onDestroy(() => {
        if (chart) {
            chart.destroy();
        }
    });
    
    function renderChart() {
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        if (chart) {
            chart.destroy();
        }
        
        chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.map(item => item.category),
                datasets: [{
                    data: data.map(item => item.total),
                    backgroundColor: [
                        '#4f46e5', '#10b981', '#f59e0b', '#ef4444', 
                        '#8b5cf6', '#06b6d4', '#f97316', '#8b5cf6'
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ₹${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });
    }
    
    $: if (chart && data.length > 0) {
        chart.data.labels = data.map(item => item.category);
        chart.data.datasets[0].data = data.map(item => item.total);
        chart.update();
    }
</script>

<div class="chart-container w-full h-80 relative">
    {#if data.length === 0}
        <div class="absolute inset-0 flex items-center justify-center text-gray-500">
            <div class="text-center">
                <div class="text-4xl mb-2">📊</div>
                <p>No data available</p>
                <p class="text-sm">Add expenses to see the chart</p>
            </div>
        </div>
    {:else}
        <canvas bind:this={canvas} class="w-full h-full"></canvas>
    {/if}
</div>

<style>
    .chart-container {
        min-height: 320px;
    }
</style>