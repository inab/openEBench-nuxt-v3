<template>
	<div class="plot-failure" :class="{ 'plot-failure--complete': allFailed }">
		<div class="plot-failure__message" role="status">
			<UIcon name="i-heroicons-exclamation-circle" aria-hidden="true" />
			<span>{{ allFailed ? 'The chart data in this section could not be loaded.' : message }}</span>
		</div>
		<p v-if="allFailed" class="plot-failure__help">
			Try again, or contact support if the problem continues.
		</p>
		<div class="plot-failure__actions">
			<UButton type="button" variant="outline" icon="i-heroicons-arrow-path" @click="emit('retry')">
				Try again
			</UButton>
			<SupportContact v-if="allFailed" area="Observatory" />
		</div>
	</div>
</template>

<script setup lang="ts">
import SupportContact from '@/components/Common/SupportContact.vue';

withDefaults(defineProps<{ allFailed?: boolean; message?: string }>(), {
	allFailed: false,
	message: 'Chart data is unavailable.',
});
const emit = defineEmits<{ retry: [] }>();
</script>

<style scoped>
.plot-failure {
	padding: 1rem;
	border: 1px solid #e1e7ed;
	border-radius: 0.75rem;
	background: #f8fafc;
	color: #425466;
}
.plot-failure--complete {
	border-color: #f0d892;
	background: #fff9e9;
}
.plot-failure__message {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	font-weight: 600;
}
.plot-failure__help {
	margin: 0.5rem 0 0;
	font-size: 0.875rem;
}
.plot-failure__actions {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem;
	align-items: flex-start;
	margin-top: 0.75rem;
}
</style>
