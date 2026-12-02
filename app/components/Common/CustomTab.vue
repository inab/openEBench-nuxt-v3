<template>
	<div class="overflow-x-auto">
		<UTabs
			:items="tabs"
			:model-value="String(selected)"
			:content="false"
			:ui="{ indicator: 'bg-secondaryOeb-400' }"
			class="w-full min-w-max oeb-tabs dashboard-tabs"
			@update:model-value="changeSelected"
		/>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
	items: Array<{ id?: string | number; index: string | number; icon: string; label: string }>;
	selected: string | number;
}>();

const emit = defineEmits<{
	'change-selected': [index: string | number];
}>();

const tabs = computed(() => props.items.map((item) => ({ ...item, value: String(item.index) })));

function changeSelected(value: string | number) {
	const item = props.items.find((tab) => String(tab.index) === String(value));
	if (item) emit('change-selected', item.index);
}
</script>

<style scoped>
.dashboard-tabs.oeb-tabs > :deep([data-slot='list'] > [data-slot='indicator']),
.dashboard-tabs.oeb-tabs
	> :deep([data-slot='list'] > [data-slot='trigger'][data-state='active']::before) {
	background-color: var(--color-secondaryOeb-400);
}

.dashboard-tabs.oeb-tabs
	> :deep(
		[data-slot='list'] > [data-slot='trigger'][data-state='inactive'] [data-slot='leadingIcon']
	),
.dashboard-tabs.oeb-tabs
	> :deep([data-slot='list'] > [data-slot='trigger'][data-state='inactive']:not(:disabled):hover) {
	color: var(--color-secondaryOeb-500);
}
</style>
