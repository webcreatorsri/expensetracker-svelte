<script>
	import { onMount } from "svelte";
	import { goto } from "$app/navigation";

	onMount(() => {
		// Check if user is logged in
		const user = localStorage.getItem("user");
		if (user) {
			goto("/dashboard");
		} else {
			goto("/login");
		}
	});
</script>

<div class="min-h-screen bg-blue-500 flex items-center justify-center">
	<div class="text-center">
		<h1 class="text-6xl font-bold text-white mb-4">🎉</h1>
		<h2 class="text-4xl font-bold text-white mb-2">WELCOME!</h2>
	</div>
</div>
