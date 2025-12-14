<script>
	import { authAPI } from "$lib/api.js";
	import { goto } from "$app/navigation";

	let userData = {
		username: "",
		email: "",
		password: "",
		confirmPassword: ""
	};
	let error = "";
	let loading = false;
	let success = false;

	async function handleRegister() {
		if (userData.password !== userData.confirmPassword) {
			error = "Passwords do not match";
			return;
		}

		loading = true;
		error = "";
		
		try {
			await authAPI.register({
				username: userData.username,
				email: userData.email,
				password: userData.password
			});
			
			success = true;
			setTimeout(() => {
				goto("/login");
			}, 2000);
			
		} catch (err) {
			error = err.response?.data?.error || "Registration failed";
		} finally {
			loading = false;
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center p-4">
	<div class="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
		<div class="text-center mb-8">
			<h1 class="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
			<p class="text-gray-600">Join Expense Tracker today</p>
		</div>

		{#if success}
			<div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded text-center">
				<p class="font-semibold">Registration successful!</p>
				<p>Redirecting to login...</p>
			</div>
		{:else}
			<form on:submit|preventDefault={handleRegister} class="space-y-4">
				<div>
					<label class="block text-sm font-medium text-gray-700 mb-2">Username</label>
					<input
						type="text"
						bind:value={userData.username}
						class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
						required
					/>
				</div>

				<div>
					<label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
					<input
						type="email"
						bind:value={userData.email}
						class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
						required
					/>
				</div>

				<div>
					<label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
					<input
						type="password"
						bind:value={userData.password}
						class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
						required
					/>
				</div>

				<div>
					<label class="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
					<input
						type="password"
						bind:value={userData.confirmPassword}
						class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
					class="w-full bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:opacity-50"
				>
					{#if loading}
						Creating Account...
					{:else}
						Create Account
					{/if}
				</button>

				<div class="text-center">
					<a href="/login" class="text-blue-500 hover:text-blue-600">
						Already have an account? Sign in
					</a>
				</div>
			</form>
		{/if}
	</div>
</div>
