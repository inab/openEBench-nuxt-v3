<template>
	<div v-if="total > itemsPerPage" class="app-pagination">
		<UPagination
			v-model:page="page"
			:items-per-page="itemsPerPage"
			:total="total"
			:sibling-count="1"
			show-edges
			variant="outline"
			active-variant="outline"
			color="neutral"
		/>
	</div>
</template>

<script setup lang="ts">
defineProps<{
	itemsPerPage: number;
	total: number;
}>();

const page = defineModel<number>('page', { default: 1 });
</script>

<style scoped>
.app-pagination {
	display: flex;
	justify-content: center;
}
</style>
