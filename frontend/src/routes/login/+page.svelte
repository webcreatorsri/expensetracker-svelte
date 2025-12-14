<script>
	import { authAPI } from "$lib/api.js";
	import { user, authToken } from "$lib/stores.js";
	import { goto } from "$app/navigation";

	let credentials = {
		username: "",
		password: ""
	};
	let error = "";
	let loading = false;

	async function handleLogin() {
		loading = true;
		error = "";
		
		try {
			const response = await authAPI.login(credentials);
			
			if (response.data.token) {
				authToken.set(response.data.token);
				user.set(response.data.user);
				goto("/dashboard");
			}
		} catch (err) {
			error = err.response?.data?.error || "Login failed";
		} finally {
			loading = false;
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
	<div class="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
		<div class="text-center mb-8">
			<h1 class="text-3xl font-bold text-gray-900 mb-2">Expense Tracker</h1>
			<p class="text-gray-600">Sign in to manage your expenses</p>
			<p class="text-sm text-blue-600 font-semibold mt-1"></p>
		</div>

		<form on:submit|preventDefault={handleLogin} class="space-y-6">
			<div>
				<label class="block text-sm font-medium text-gray-700 mb-2">Username</label>
				<input
					type="text"
					bind:value={credentials.username}
					class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					placeholder="Enter username"
					required
				/>
			</div>

			<div>
				<label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
				<input
					type="password"
					bind:value={credentials.password}
					class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
					placeholder="Enter password"
					required
				/>
			</div>

			{#if error}
				<div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
					{error}
				</div>
			{/if}

			<button
				type="submit"
				disabled={loading}
				class="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:opacity-50"
			>
				{#if loading}
					Signing in...
				{:else}
					Sign In
				{/if}
			</button>

			<div class="text-center">
				<a href="/register" class="text-blue-500 hover:text-blue-600">
					Don't have an account? Sign up
				</a>
			</div>
		</form>
	</div>
</div>
