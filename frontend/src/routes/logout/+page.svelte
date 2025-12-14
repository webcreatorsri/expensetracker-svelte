<script>
	import { onMount } from "svelte";
	import { goto } from "$app/navigation";

	onMount(() => {
		// Clear any stored data
		localStorage.removeItem("authToken");
		localStorage.removeItem("user");
		
		// Redirect to login
		setTimeout(() => {
			goto("/login");
		}, 1000);
	});
</script>

<div class="min-h-screen bg-gray-100 flex items-center justify-center p-8">
	<div class="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
		<div class="text-4xl mb-4">👋</div>
		<h1 class="text-2xl font-bold text-gray-900 mb-4">Logging out...</h1>
		<p class="text-gray-600 mb-6">You have been successfully logged out.</p>
		<div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
	</div>
</div>
