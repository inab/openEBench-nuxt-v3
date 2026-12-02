<template>
	<div class="challenge_metric__content">
		<div v-if="isFetchingData" class="">
			<div class="spinner">Loading...</div>
		</div>
		<UAlert v-else-if="fetchError" color="error" variant="soft" :description="fetchError" />
		<div v-else class="challenge-metric-box">
			<div class="challenge-metric-content">
				<div class="challenge-metric-content__header">
					<div class="challenge-metric-content__header__title font-bold">
						{{ metricData.title }}
					</div>
					<div class="challenge-metric-content__header__description">
						{{ metricData.description }}
					</div>
					<div v-if="visualization" class="challenge-metric-content__header__visualization">
						This metric is often represented with a chart type:
						<b>{{ visualization.name }}</b>
						<div class="w-100 visualization-image">
							<img
								:src="visualization.image"
								:alt="`${visualization.name} example`"
								class="w-100"
							/>
						</div>
						<NuxtLink
							:to="`/dashboard/metrics/plots?plot=${visualization.id}`"
							class="inline-block mb-3 text-primaryOeb-500 underline"
						>
							Explore {{ visualization.name }} in the plot playground
						</NuxtLink>
					</div>
					<div v-else class="my-3 text-sm text-gray-500">
						No chart recommendation is available for this metric.
						<NuxtLink to="/dashboard/metrics/plots" class="text-primaryOeb-500 underline">
							Explore the plot playground
						</NuxtLink>
					</div>
					<UButton label="View Metric" icon="i-heroicons-eye-16-solid" @click="isOpen = true" />
				</div>
			</div>
		</div>
		<UModal v-model:open="isOpen" :title="`Metric: ${metricData.title}`">
			<template #content>
				<UCard
					:ui="{
						root: 'bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800 ring-1 ring-gray-200 dark:ring-gray-800 rounded-lg shadow',
						body: 'p-4 sm:p-6',
						header: 'px-4 py-2 sm:p-6',
					}"
				>
					<template #header>
						<div class="flex items-center justify-between">
							<div
								class="text-primaryOeb-500 text-base font-semibold leading-6 text-gray-900 dark:text-white"
							>
								Metric: {{ metricData.title }}
							</div>
							<UButton
								color="neutral"
								variant="ghost"
								icon="i-heroicons-x-mark-20-solid"
								aria-label="Close metric"
								class=""
								@click="isOpen = false"
							/>
						</div>
					</template>

					<div class="challenge-metric-content__data text-neutral-500">
						<div class="challenge-metric-content__data__value pb-2">
							<span class="font-bold">ID: </span>
							<span class="challenge-metric-content__data__value__contact text-neutral-500">
								{{ metricData._id }}
							</span>
						</div>
						<div class="challenge-metric-content__data__value pb-2">
							<span class="font-bold">Title: </span>
							<span class="challenge-metric-content__data__value__contact text-neutral-500">
								{{ metricData.title }}
							</span>
						</div>
						<div class="challenge-metric-content__data__value pb-2">
							<span class="font-bold">Description: </span>
							<span class="challenge-metric-content__data__value__contact text-neutral-500">
								{{ metricData.description }}
							</span>
						</div>
						<div class="challenge-metric-content__data__value pb-2">
							<span class="font-bold">Original ID: </span>
							<span class="challenge-metric-content__data__value__contact text-neutral-500">
								{{ metricData.orig_id }}
							</span>
						</div>
						<div class="challenge-metric-content__data__value pb-2">
							<span class="font-bold">Contacts: </span>
							<span v-for="contact in metricData.metrics_contact_ids" :key="contact" class="">
								<span class="challenge-metric-content__data__value__contact text-neutral-500">
									{{ formatContact(contact) }}
								</span>
								<span
									v-if="contact !== metricData.metrics_contact_ids.slice(-1)[0]"
									class="text-neutral-500"
									>,
								</span>
							</span>
						</div>
						<div
							v-if="metricData.formal_definition && metricData.formal_definition !== ''"
							class="challenge-metric-content__data__unit pb-2"
						>
							<span class="font-bold">Formal Definition:</span>
							{{ metricData.formal_definition }}
						</div>
						<div
							v-if="metricData.references && metricData.references.length > 0"
							class="challenge-metric-content__data__references pb-2"
						>
							<span class="font-bold">References: </span>
							<span v-for="reference in metricData.references" :key="reference">
								<span class="challenge-metric-content__data__references__reference">
									{{ reference }}
								</span>
								<span v-if="reference !== metricData.references.slice(-1)[0]">, </span>
							</span>
						</div>
						<div class="challenge-metric-content__data__references pb-2">
							<span class="font-bold">Orig ID: </span> {{ metricData.orig_id }}
						</div>
						<div
							v-if="metricData._metadata && Object.keys(metricData._metadata).length > 0"
							class="challenge-metric-content__data__metadata pb-2"
						>
							<span class="font-bold">Metadata: </span>
							<div v-for="(value, key) in metricData._metadata" :key="key" class="">
								{{ key }} - {{ value }}
							</div>
						</div>
					</div>
				</UCard>
			</template>
		</UModal>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import type { MetricData } from '~~/types/challenge_metric';
import type { ChartDefault } from '~~/types/visualizations';
import { ChartBar, ChartScatter } from '~~/constants/visualization_const';

const props = defineProps<{
	isLoadingData: boolean;
	metricId: string;
	metricTool: string;
}>();

const metricId = computed(() => {
	return props.metricId;
});

const isOpen = ref(false);

const runtimeConfig = useRuntimeConfig();
const { data } = useAuth();
const isFetchingData = ref(true);
const fetchError = ref('');
const token = data.value?.accessToken as string;

const metricData = ref<MetricData>({
	title: '',
	description: '',
	metrics_contact_ids: [],
	formal_definition: '',
	references: [],
	orig_id: '',
	_metadata: {},
	representation_hints: {},
});

const formatContact = (contact: string): string => {
	return contact.replace('.', ' ');
};

const fetchMetricData = async (): Promise<void> => {
	try {
		const response = await fetch(
			scientificServiceUrl(
				runtimeConfig.public.SCIENTIFIC_SERVICE_URL,
				`staged/Metrics/${metricId.value}`
			),
			{
				headers: {
					Authorization: `Bearer ${token}`,
					Accept: 'application/json',
				},
				method: 'GET',
			}
		);
		if (!response.ok) throw new Error(`Failed to load metric (HTTP ${response.status})`);
		const data = await response.json();
		metricData.value = data;
	} catch (error) {
		console.error(error);
		fetchError.value = 'Metric details could not be loaded.';
	} finally {
		isFetchingData.value = false;
	}
};

const visualization = computed<ChartDefault | null>(() => {
	const hints = metricData.value.representation_hints;
	if (hints?.visualization) return new ChartBar();
	if (hints?.optimization) return new ChartScatter();
	return null;
});

onMounted(() => {
	fetchMetricData();
});
</script>

<style scoped lang="scss">
.challenge-metric-content__header__description {
	text-transform: capitalize;
}
.visualization-image {
	max-height: 190px;
	padding: 10px 0 30px;
	display: flex;
	justify-content: center;
	img {
		max-height: 150px;
		max-width: 150px;
	}
}
.challenge-metric-box {
	box-shadow:
		rgba(0, 0, 0, 0.05) 0px 6px 24px 0px,
		rgba(0, 0, 0, 0.08) 0px 0px 0px 1px !important;
	display: flex;
	flex-direction: column;
	padding: 10px 15px;
	border-radius: 0.375rem;
}
</style>
