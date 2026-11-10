<template>
	<div class="flex items-center justify-center gap-2 py-8 text-sm text-gray-600" role="status">
		<UIcon name="i-heroicons-arrow-path" class="h-5 w-5 animate-spin" aria-hidden="true" />
		<span>Loading {{ label }}...</span>
	</div>
</template>

<script setup lang="ts">
defineProps<{ label: string }>();
</script>
