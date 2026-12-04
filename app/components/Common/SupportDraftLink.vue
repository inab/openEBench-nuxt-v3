<template>
	<a ref="link" :href="href" class="support-draft">
		<UIcon name="i-heroicons-envelope" aria-hidden="true" class="support-draft__icon" />
		Open email draft
	</a>
</template>

<script setup lang="ts">
import { ref } from 'vue';

defineProps<{ href: string }>();
const link = ref<HTMLAnchorElement | null>(null);
defineExpose({ open: () => link.value?.click() });
</script>

<style scoped>
.support-draft {
	display: inline-flex;
	align-items: center;
	gap: 0.5rem;
	padding: 0.6rem 1rem;
	border-radius: 0.375rem;
	background: #0b579f;
	color: white;
	font-weight: 600;
	text-decoration: none;
	transition:
		background-color 0.2s ease,
		transform 0.2s ease;
}

.support-draft:hover {
	background: #08447e;
	color: white;
	transform: translateY(-2px);
}

.support-draft:focus-visible {
	outline: 3px solid #79b4ed;
	outline-offset: 3px;
}

.support-draft__icon {
	width: 1.15rem;
	height: 1.15rem;
}

@media (prefers-reduced-motion: reduce) {
	.support-draft {
		transition: none;
	}

	.support-draft:hover {
		transform: none;
	}
}
</style>
