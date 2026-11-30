<template>
	<div class="common-tab">
		<div class="tab-header rounded-lg items-center">
			<div
				v-for="item in itemsTab"
				:key="item.id"
				class="tab-item ease-out duration-200 transition-colors"
				:class="{ selected: selectTab == item.index }"
				@click="emit('change-selected', item.index)"
			>
				<span>
					<UIcon :name="item.icon" />
				</span>
				{{ item.label }}
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
	items: Array<{ id?: string | number; index: string | number; icon: string; label: string }>;
	selected: string | number;
}>();

const selectTab = computed(() => props.selected);
const itemsTab = computed(() => props.items);
const emit = defineEmits(['change-selected']);
</script>

<style scoped lang="scss">
.common-tab {
	.tab-header {
		display: flex;
		align-items: stretch;
		justify-content: space-around;
		gap: 0.25rem;
		padding: 0.25rem;
		color: var(--color-gray-500);
		border-radius: 0.5rem;
		font-size: 14px;
		background-color: var(--color-gray-200);
		.tab-item {
			cursor: pointer;
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 0.5rem;
			flex: 1;
			min-width: 0;
			height: 36px;
			padding: 0 0.75rem;
			border-radius: 0.5rem;
			line-height: 1;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
			span {
				display: inline-flex;
				align-items: center;
				justify-content: center;
				flex-shrink: 0;
				font-size: 18px;
				color: var(--color-secondaryOeb-500);
				transition: color 0.2s;
			}
			&:hover:not(.selected) {
				color: var(--color-primaryOeb-500);
				background-color: rgba(255, 255, 255, 0.6);
			}
			&.selected {
				color: white;
				background-color: var(--color-secondaryOeb-400);
				span {
					color: white;
				}
			}
		}
	}
	.tab-content {
		padding: 1rem 0;
	}
}
</style>
