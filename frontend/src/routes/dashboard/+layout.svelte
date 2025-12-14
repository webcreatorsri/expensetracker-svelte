<script>
    import { user, authToken } from "$lib/stores.js";
    import { goto } from "$app/navigation";
    import { onMount } from "svelte";
    import { page } from "$app/stores";
    
    let sidebarOpen = true;
    
    onMount(() => {
        // Check if user is authenticated
        const token = localStorage.getItem("authToken");
        const userData = localStorage.getItem("user");
        
        console.log("🔐 Auth check - Token exists:", !!token, "User exists:", !!userData);
        
        if (!token || !userData) {
            console.warn("🚫 No authentication found, redirecting to login");
            goto("/login");
        } else {
            // Update stores with existing data
            authToken.set(token);
            user.set(JSON.parse(userData));
            console.log("✅ User authenticated:", JSON.parse(userData).username);
        }
    });

    function logout() {
        console.log("🚪 Logging out...");
        authToken.set(null);
        user.set(null);
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        goto("/login");
    }

    // Toggle sidebar for mobile
    function toggleSidebar() {
        sidebarOpen = !sidebarOpen;
    }
</script>

<div class="flex h-screen bg-gray-50 dark:bg-gray-900">
    <!-- Sidebar Backdrop for mobile -->
    {#if sidebarOpen}
        <div 
            class="fixed inset-0 flex z-40 md:hidden"
            on:click={() => sidebarOpen = false}
        >
            <div class="fixed inset-0 bg-gray-600 bg-opacity-75"></div>
        </div>
    {/if}

    <!-- Sidebar -->
    <div class="hidden md:flex md:flex-shrink-0">
        <div class="flex flex-col w-64">
            <!-- Sidebar component -->
            <div class="flex flex-col flex-grow bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 pt-5 pb-4 overflow-y-auto">
                <!-- Logo and App Name -->
                <div class="flex items-center flex-shrink-0 px-4">
                    <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <span class="text-white font-bold text-lg">💰</span>
                    </div>
                    <div class="ml-3">
                        <h1 class="text-lg font-bold text-gray-900 dark:text-white">Expense Tracker</h1>
                        <p class="text-xs text-blue-600 dark:text-blue-400 font-medium"></p>
                    </div>
                </div>
                
                <!-- User Info -->
                <div class="mt-6 px-4">
                    <div class="flex items-center">
                        <div class="flex-shrink-0">
                            <div class="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                {$user?.username?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                        </div>
                        <div class="ml-3">
                            <p class="text-sm font-medium text-gray-900 dark:text-white">
                                {$user?.username || 'User'}
                            </p>
                            <p class="text-xs font-medium text-gray-500 dark:text-gray-400">
                                {$user?.email || 'user@example.com'}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Navigation -->
                <nav class="mt-8 flex-1 px-4 space-y-2">
                    <!-- Dashboard -->
                    <a 
                        href="/dashboard" 
                        class="group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 {$page.url.pathname === '/dashboard' 
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800' 
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'}"
                    >
                        <span class="mr-3 text-lg">📊</span>
                        <span class="font-medium">Dashboard</span>
                    </a>

                    <!-- Expenses -->
                    <a 
                        href="/dashboard/expenses" 
                        class="group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 {$page.url.pathname === '/dashboard/expenses' 
                            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800' 
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'}"
                    >
                        <span class="mr-3 text-lg">💰</span>
                        <span class="font-medium">Expenses</span>
                    </a>

                    <!-- Categories -->
                    <a 
                        href="/dashboard/categories" 
                        class="group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 {$page.url.pathname === '/dashboard/categories' 
                            ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800' 
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'}"
                    >
                        <span class="mr-3 text-lg">📂</span>
                        <span class="font-medium">Categories</span>
                    </a>

                    <!-- Reports -->
                    <a 
                        href="/dashboard/reports" 
                        class="group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 {$page.url.pathname === '/dashboard/reports' 
                            ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800' 
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'}"
                    >
                        <span class="mr-3 text-lg">📈</span>
                        <span class="font-medium">Reports</span>
                    </a>

                    <!-- Divider -->
                    <div class="border-t border-gray-200 dark:border-gray-600 my-4"></div>

                   
                </nav>

                <!-- Logout Button -->
                <div class="flex-shrink-0 flex border-t border-gray-200 dark:border-gray-700 p-4">
                    <button
                        on:click={logout}
                        class="group flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
                    >
                        <span class="mr-3 text-lg">🚪</span>
                        <span class="font-medium">Logout</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Mobile sidebar -->
    <div class="md:hidden {sidebarOpen ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-50 w-64">
        <div class="flex flex-col flex-grow bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 pt-5 pb-4 overflow-y-auto">
            <!-- Mobile sidebar content (same as desktop) -->
            <div class="flex items-center justify-between flex-shrink-0 px-4">
                <div class="flex items-center">
                    <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <span class="text-white font-bold text-lg">💰</span>
                    </div>
                    <div class="ml-3">
                        <h1 class="text-lg font-bold text-gray-900 dark:text-white">Expense Tracker</h1>
                        <p class="text-xs text-blue-600 dark:text-blue-400 font-medium">[Jayasri]</p>
                    </div>
                </div>
                <button
                    on:click={toggleSidebar}
                    class="text-gray-400 hover:text-gray-500"
                >
                    <span class="text-2xl">×</span>
                </button>
            </div>
            
            <!-- Rest of mobile sidebar content same as desktop -->
            <div class="mt-6 px-4">
                    <div class="flex items-center">
                        <div class="flex-shrink-0">
                            <div class="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                {$user?.username?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                        </div>
                        <div class="ml-3">
                            <p class="text-sm font-medium text-gray-900 dark:text-white">
                                {$user?.username || 'User'}
                            </p>
                            <p class="text-xs font-medium text-gray-500 dark:text-gray-400">
                                {$user?.email || 'user@example.com'}
                            </p>
                        </div>
                    </div>
                </div>

                <nav class="mt-8 flex-1 px-4 space-y-2">
                    <a 
                        href="/dashboard" 
                        class="group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 {$page.url.pathname === '/dashboard' 
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800' 
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'}"
                        on:click={() => sidebarOpen = false}
                    >
                        <span class="mr-3 text-lg">📊</span>
                        <span class="font-medium">Dashboard</span>
                    </a>

                    <a 
                        href="/dashboard/expenses" 
                        class="group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 {$page.url.pathname === '/dashboard/expenses' 
                            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800' 
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'}"
                        on:click={() => sidebarOpen = false}
                    >
                        <span class="mr-3 text-lg">💰</span>
                        <span class="font-medium">Expenses</span>
                    </a>

                    <a 
                        href="/dashboard/categories" 
                        class="group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 {$page.url.pathname === '/dashboard/categories' 
                            ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800' 
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'}"
                        on:click={() => sidebarOpen = false}
                    >
                        <span class="mr-3 text-lg">📂</span>
                        <span class="font-medium">Categories</span>
                    </a>

                    <a 
                        href="/dashboard/reports" 
                        class="group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 {$page.url.pathname === '/dashboard/reports' 
                            ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800' 
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'}"
                        on:click={() => sidebarOpen = false}
                    >
                        <span class="mr-3 text-lg">📈</span>
                        <span class="font-medium">Reports</span>
                    </a>

                    <div class="border-t border-gray-200 dark:border-gray-600 my-4"></div>

                    <div class="px-3 py-2">
                        <h3 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                            Quick Stats
                        </h3>
                        
                        <div class="flex items-center justify-between py-2">
                            <span class="text-sm text-gray-600 dark:text-gray-400">This Month</span>
                            <span class="text-sm font-semibold text-gray-900 dark:text-white">₹0.00</span>
                        </div>
                        
                        <div class="flex items-center justify-between py-2">
                            <span class="text-sm text-gray-600 dark:text-gray-400">Total Expenses</span>
                            <span class="text-sm font-semibold text-gray-900 dark:text-white">0</span>
                        </div>
                    </div>
                </nav>

                <div class="flex-shrink-0 flex border-t border-gray-200 dark:border-gray-700 p-4">
                    <button
                        on:click={logout}
                        class="group flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
                    >
                        <span class="mr-3 text-lg">🚪</span>
                        <span class="font-medium">Logout</span>
                    </button>
                </div>
        </div>
    </div>

    <!-- Main Content Area -->
    <div class="flex flex-col w-0 flex-1 overflow-hidden">
        <!-- Top bar for mobile -->
        <div class="md:hidden">
            <div class="flex items-center justify-between bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
                <button
                    on:click={toggleSidebar}
                    class="text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
                >
                    <span class="text-2xl">☰</span>
                </button>
                <div class="flex items-center">
                    <div class="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xs mr-2">
                        {$user?.username?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {$user?.username || 'User'}
                    </span>
                </div>
            </div>
        </div>

        <!-- Main content -->
        <main class="flex-1 relative overflow-y-auto focus:outline-none">
            <div class="py-6">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                    <slot />
                </div>
            </div>
        </main>
    </div>
</div>

<style>
    /* Smooth transitions */
    .transition-all {
        transition-property: all;
        transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        transition-duration: 300ms;
    }

    /* Custom scrollbar */
    .overflow-y-auto::-webkit-scrollbar {
        width: 6px;
    }

    .overflow-y-auto::-webkit-scrollbar-track {
        background: #f1f5f9;
        border-radius: 3px;
    }

    .overflow-y-auto::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 3px;
    }

    .overflow-y-auto::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
    }

    /* Dark mode scrollbar */
    .dark .overflow-y-auto::-webkit-scrollbar-track {
        background: #374151;
    }

    .dark .overflow-y-auto::-webkit-scrollbar-thumb {
        background: #6b7280;
    }

    .dark .overflow-y-auto::-webkit-scrollbar-thumb:hover {
        background: #9ca3af;
    }
</style>