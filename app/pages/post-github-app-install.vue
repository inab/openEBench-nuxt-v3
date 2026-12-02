<template>
	<div class="container py-5">
		<div class="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-8 shadow">
			<h1 class="text-2xl font-semibold mb-4">Setup complete</h1>
			<p>
				The
				<a
					href="https://github.com/apps/oeb-fairsoft-evaluator"
					target="_blank"
					rel="noopener noreferrer"
					class="text-primaryOeb-500 underline"
					>FAIR Evaluator GitHub App</a
				>
				can now access your repository's metadata.
			</p>
			<p class="mt-4">
				You can import your repository's metadata in the
				<NuxtLink to="/observatory/Evaluation" class="text-primaryOeb-500 underline">
					FAIR Evaluator </NuxtLink
				>.
			</p>
		</div>
	</div>
</template>

<script setup lang="ts">
definePageMeta({ alias: ['/observatory/PostGitHubInstall'] });
</script>
