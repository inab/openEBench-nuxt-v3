<template>
	<div class="custom-tabs">
		<!-- Participants -->
		<div class="custom-tabs__table">
			<table>
				<tbody>
					<tr v-for="row in paginatedData" :key="row[0]?.key">
						<td v-for="(item, index) in row" :key="index" class="custom-tabs-item">
							<template v-if="item.label.length > 25">
								<UTooltip
									:text="formatName(item.label, 'tooltip')"
									:popper="{ offsetDistance: 16 }"
									:ui="{
										content: 'bg-primaryOeb-500 text-white w-auto',
									}"
								>
									<button
										class="custom-tabs-button truncate"
										:class="{
											'custom-tabs-button--active': item.key == selected?.key,
										}"
										@click="selected = item"
									>
										{{ formatName(item.label) ? formatName(item.label) : formatName(item.name) }}
									</button>
								</UTooltip>
							</template>

							<!-- If the item.name is less than 25 characters, do not display the Tooltip. -->
							<template v-else>
								<button
									class="custom-tabs-button truncate"
									:class="{
										'custom-tabs-button--active': item.key == selected?.key,
									}"
									@click="selected = item"
								>
									{{ formatName(item.label) ? formatName(item.label) : formatName(item.name) }}
								</button>
							</template>
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<!-- Paginator -->
		<div
			v-if="props.data.length > itemsPerPage"
			class="flex justify-end px-3 py-3.5 border-t border-gray-200 dark:border-gray-700"
		>
			<AppPagination
				v-model:page="currentPage"
				:items-per-page="itemsPerPage"
				:total="props.data.length"
			/>
		</div>

		<!-- Widgets -->
		<div class="custom-tabs-content mt-4">
			<div v-for="item in props.data" v-show="item.key === selected?.key" :key="item.key">
				<LoaderChartWidgets
					v-if="visitedKeys.has(item.key)"
					:data="item"
					:metrics="props.metrics"
				/>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import AppPagination from '@/components/Common/AppPagination.vue';
import LoaderChartWidgets from '@/components/Widgets/LoaderChartWidgets.vue';
import { ref, computed, nextTick, watch } from 'vue';
import type { GraphData, GraphMetric } from '~~/types/pages-types';

const props = defineProps<{
	data: GraphData[];
	metrics: GraphMetric[];
}>();
const emit = defineEmits<{ change: [item: GraphData] }>();

const formatName = (text: string | undefined, type?: string) => {
	if (typeof text === 'string' && text.startsWith('Dataset_participant:3D:2022-12-17_')) {
		if (type == 'tooltip') {
			return text.replace('Dataset_participant:', '');
		} else {
			return text.replace('Dataset_participant:3D:2022-12-17_', '');
		}
	}
	return text;
};

// States for pagination
const currentPage = ref(1);
const itemsPerPage = 25; // 5 filas x 4 columnas = 20 botones por página
const columns = 5;

// Calculate items to be displayed on the current page
const paginatedData = computed(() => {
	const start = (currentPage.value - 1) * itemsPerPage;
	const end = start + itemsPerPage;
	const pageData = props.data.slice(start, end);

	// Organizar los elementos en filas de # columnas
	const rows = [];
	for (let i = 0; i < pageData.length; i += columns) {
		rows.push(pageData.slice(i, i + columns));
	}
	return rows;
});

const selected = ref(props.data[0] ? props.data[0] : null);
const visitedKeys = ref(new Set(selected.value ? [selected.value.key] : []));

watch(selected, async (item) => {
	if (!item) return;
	visitedKeys.value.add(item.key);
	emit('change', item);
	await nextTick();
	window.dispatchEvent(new Event('resize'));
});
</script>

<style lang="scss" scoped>
.custom-tabs {
	.no-visible {
		display: none;
	}

	.custom-tabs__table {
		table {
			width: 100%;
			border-collapse: collapse;

			td {
				padding: 5px;
				text-align: center;
			}
		}
	}

	.custom-tabs__pagination {
		display: flex;
		justify-content: center;
		margin-top: 20px;

		button {
			margin: 0 10px;
			padding: 8px 16px;
			cursor: pointer;
			background-color: rgb(241, 245, 249, 0.5);
			border: none;
			border-radius: 6px;
		}

		button:disabled {
			cursor: not-allowed;
			opacity: 0.5;
		}
	}

	.custom-tabs-button {
		border-radius: 6px;
		color: var(--color-gray-500);
		cursor: pointer;
		font-size: 16px;
		font-weight: 400;
		width: 15em;
		padding: 8px 10px;
		text-align: center;
		text-decoration: none;
		background-color: rgb(241, 245, 249, 0.5);
		transition: 0.3s cubic-bezier(0.25, 0.8, 0.5, 1);
	}

	.custom-tabs-button--active {
		background-color: var(--color-primaryOeb-500);
		color: white;
	}

	.custom-tabs-button:not(.custom-tabs-button--active):hover {
		color: var(--color-primaryOeb-500);
	}
}
</style>
