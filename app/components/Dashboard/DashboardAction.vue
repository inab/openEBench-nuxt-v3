<template>
	<button
		v-if="loading || disabled"
		class="dashboard-action"
		type="button"
		:aria-label="loading ? `Checking availability for ${label}` : undefined"
		disabled
	>
		<UIcon
			v-if="loading"
			name="i-heroicons-arrow-path"
			class="dashboard-action__spinner"
			aria-hidden="true"
		/>
		{{ loading ? 'Checking availability...' : label }}
	</button>
	<NuxtLink v-else :to="to" class="dashboard-action">{{ label }}</NuxtLink>
</template>

<script setup lang="ts">
withDefaults(
	defineProps<{
		to: string;
		label: string;
		loading?: boolean;
		disabled?: boolean;
	}>(),
	{ loading: false, disabled: false }
);
</script>

<style scoped>
.dashboard-action {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	min-height: 42px;
	padding: 0.6rem 1rem;
	border: 1px solid #0b579f;
	border-radius: 0.5rem;
	background: #0b579f;
	color: white;
	font-size: 0.875rem;
	font-weight: 600;
	line-height: 1.25;
	text-align: center;
	text-decoration: none;
	transition: background-color 0.2s ease;
}

.dashboard-action:hover {
	background: #08447e;
	color: white;
}

.dashboard-action:focus-visible {
	outline: 3px solid #79b4ed;
	outline-offset: 3px;
}

.dashboard-action:disabled {
	border-color: #cbd5e1;
	background: #e2e8f0;
	color: #475569;
	cursor: not-allowed;
}

.dashboard-action__spinner {
	width: 1rem;
	height: 1rem;
	animation: dashboard-spin 1s linear infinite;
}

@keyframes dashboard-spin {
	to {
		transform: rotate(360deg);
	}
}

@media (prefers-reduced-motion: reduce) {
	.dashboard-action {
		transition: none;
	}

	.dashboard-action__spinner {
		animation: none;
	}
}
</style>
