<template>
	<div class="p-3">
		<UAlert v-if="error" color="error" variant="soft" :description="error" />
		<USkeleton v-else-if="loading" class="h-80 w-full" />
		<component :is="plot" v-else-if="plot" v-bind="plotProps" />
	</div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, ref, shallowRef, watch, type Component } from 'vue';
import { labels as fairLabels } from '~~/stores/observatory/fairness';

definePageMeta({
	layout: 'embedded',
	alias: ['/observatory/visualizations/:domain/:visualization/:collection?'],
});

type Data = Record<string, unknown>;
type PlotConfig = {
	endpoint: string;
	component: Component;
	props: (data: Data) => Data;
};

function array(data: Data, key: string): unknown[] {
	const value = data[key];
	if (!Array.isArray(value)) throw new Error(`Missing chart data: ${key}`);
	return value;
}

function object(value: unknown): Data {
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		throw new Error('Invalid chart data');
	}
	return value as Data;
}

const configs: Record<string, PlotConfig> = {
	'licenses/LicensesPie': {
		endpoint: 'licenses_summary_sunburst',
		component: defineAsyncComponent(
			() => import('~/components/Observatory/trends/licenses/PlotLicensesPie.vue')
		),
		props: (data) => ({
			labels: array(data, 'ids'),
			parents: array(data, 'parents'),
			values: array(data, 'v'),
			text: array(data, 'text'),
			height: 450,
		}),
	},
	'licenses/LicensesBars': {
		endpoint: 'licenses_open_source',
		component: defineAsyncComponent(
			() => import('~/components/Observatory/trends/licenses/PlotLicensesBars.vue')
		),
		props: (data) => ({
			countsPermissive: array(data, 'counts_permissive'),
			licensesPermissive: array(data, 'licenses_permissive'),
			countsCopyleft: array(data, 'counts_copyleft'),
			licensesCopyleft: array(data, 'licenses_copyleft'),
			countsData: array(data, 'counts_data'),
			licensesData: array(data, 'licenses_data'),
			height: 450,
		}),
	},
	'versioning/VersioningPie': {
		endpoint: 'semantic_versioning',
		component: defineAsyncComponent(
			() => import('~/components/Observatory/trends/versioning/VersioningPlot.vue')
		),
		props: (data) => ({
			labels: array(data, 'labels'),
			values: array(data, 'values'),
			height: 450,
		}),
	},
	'versionControl/VersionControlBars': {
		endpoint: 'version_control_repositories',
		component: defineAsyncComponent(
			() => import('~/components/Observatory/trends/versionControl/VersionControlPlot.vue')
		),
		props: (data) => ({ xValues: Object.values(data), yValues: Object.keys(data), height: 450 }),
	},
	'publications/PublicationsScatters': {
		endpoint: 'publications_journals_IF',
		component: defineAsyncComponent(
			() => import('~/components/Observatory/trends/publications/PublicationsPlot.vue')
		),
		props: (data) => ({
			tools: object(data.tools),
			publications: object(data.publications),
			citations: object(data.citations),
			height: 450,
		}),
	},
	'dependencies/DependenciesLollipop': {
		endpoint: 'dependencies_count',
		component: defineAsyncComponent(
			() => import('~/components/Observatory/trends/dependencies/DependenciesPlot.vue')
		),
		props: (data) => ({ data }),
	},
	'documentation/DocumentationBars': {
		endpoint: 'documentation',
		component: defineAsyncComponent(
			() => import('~/components/Observatory/trends/documentation/DocumentationPlot.vue')
		),
		props: (data) => ({ data }),
	},
	'formats/FormatsInput': {
		endpoint: 'input_formats',
		component: defineAsyncComponent(
			() => import('~/components/Observatory/trends/formats/FormatsPlot.vue')
		),
		props: (data) => ({ data, color: '#F7B55E' }),
	},
	'formats/FormatsOutput': {
		endpoint: 'output_formats',
		component: defineAsyncComponent(
			() => import('~/components/Observatory/trends/formats/FormatsPlot.vue')
		),
		props: (data) => ({ data, color: '#6FAD6F' }),
	},
};

const fairnessDimensions: Record<string, 'F' | 'A' | 'I' | 'R'> = {
	'FAIRness/FindabilityBubble': 'F',
	'FAIRness/AccessibilityBubble': 'A',
	'FAIRness/InteroperabilityBubble': 'I',
	'FAIRness/ReusabilityBubble': 'R',
};
const bubbleChart = defineAsyncComponent(
	() => import('~/components/Observatory/fairness/BubbleChart.vue')
);
const route = useRoute();
const { $observatory } = useNuxtApp();
const plot = shallowRef<Component | null>(null);
const plotProps = ref<Data>({});
const loading = ref(true);
const error = ref('');
let sequence = 0;

async function fetchData(endpoint: string, collection: string): Promise<Data> {
	const response = await $observatory<{ data: unknown }>(`/api/stats/tools/${endpoint}`, {
		method: 'GET',
		query: { collection },
	});
	return object(response.data);
}

watch(
	() => [route.params.domain, route.params.visualization, route.params.collection],
	async ([domain, visualization, requestedCollection]) => {
		const request = ++sequence;
		const key = `${domain}/${visualization}`;
		const collection =
			typeof requestedCollection === 'string' && requestedCollection
				? requestedCollection
				: 'tools';
		const dimension = fairnessDimensions[key];
		const config = configs[key];
		plot.value = null;
		error.value = '';
		loading.value = true;
		try {
			if (dimension) {
				const [data, control] = await Promise.all([
					fetchData('fair_scores_summary', collection),
					fetchData('fair_scores_summary', 'tools'),
				]);
				if (request !== sequence) return;
				plotProps.value = {
					divId: 'embedded-fairness',
					collection,
					collectionScores: array(data, dimension),
					controlScores: array(control, dimension),
					indicatorsLabels: fairLabels[dimension],
					collectionColors: ['#5da4d6', '#ff900e', '#2ca065', '#bd86f0'],
					collectionColorsLines: ['#0075c7', '#995302', '#046b37', '#5e3d7d'],
					height: 450,
				};
				plot.value = bubbleChart;
			} else if (config) {
				const data = await fetchData(config.endpoint, collection);
				if (request !== sequence) return;
				plotProps.value = config.props(data);
				plot.value = config.component;
			} else {
				error.value = 'This visualization is not available.';
			}
		} catch (cause) {
			if (request !== sequence) return;
			console.error('Unable to load embedded visualization:', cause);
			error.value = 'Unable to load this visualization. Please try again later.';
		} finally {
			if (request === sequence) loading.value = false;
		}
	},
	{ immediate: true }
);
</script>
