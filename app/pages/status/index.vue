<template>
	<div class="status-page">
		<BreadcrumbsBar :breadcrumbs-array="routeArray" />
		<div class="container mx-auto px-4 pb-12">
			<div class="primary label-btn">
				<h2 class="status-page__title text-primaryOeb-500">Status Services</h2>
			</div>

			<div
				class="status-page__banner"
				:class="globalStatus ? 'status-page__banner--ok' : 'status-page__banner--error'"
			>
				<div class="status-page__banner__text">
					<div class="status-page__banner__headline">
						<font-awesome-icon
							:icon="['fas', 'signal']"
							:class="globalStatus ? 'status-ok' : 'status-error'"
						/>
						<span v-if="isTableLoading">Checking services…</span>
						<span v-else-if="globalStatus">All systems operational</span>
						<span v-else>There is an error in some service</span>
					</div>
					<p class="status-page__banner__subtitle">
						<template v-if="isTableLoading">Please wait while we contact every service.</template>
						<template v-else-if="globalStatus">
							System Update: No Ongoing Issues, All Services Are Performing Normally
						</template>
						<template v-else>
							Service Alert: An Error Has Been Detected in some service, Our Team Is Investigating
						</template>
					</p>
					<button
						type="button"
						class="status-page__refresh"
						:disabled="isTableLoading"
						@click="fetchAndPlot"
					>
						<font-awesome-icon :icon="['fas', 'rotate']" :spin="isTableLoading" />
						Refresh
					</button>
				</div>
				<img
					class="status-page__banner__img"
					:src="globalStatus ? okImage : errorImage"
					alt="Services status illustration"
				/>
			</div>

			<section>
				<h3 class="status-page__subtitle text-primaryOeb-500">List of OpenEBench services</h3>
				<StatusTable :services="statusGeneral" :is-table-loading="isTableLoading" />
			</section>

			<section>
				<h3 class="status-page__subtitle text-primaryOeb-500">Extended view</h3>
				<div class="status-page__charts">
					<div v-for="service in services" :key="service.key" class="status-page__chart">
						<div class="status-page__chart__title">
							<span v-if="service.up === null" class="status-pending">
								<font-awesome-icon :icon="['fas', 'circle-notch']" spin />
							</span>
							<span v-else-if="service.up" class="status-ok">
								<font-awesome-icon :icon="['fas', 'circle-check']" />
							</span>
							<span v-else class="status-error">
								<font-awesome-icon :icon="['fas', 'triangle-exclamation']" />
							</span>
							<span>
								{{ service.title }}.
								<span class="font-normal">
									{{
										service.latency !== null
											? `Response time: ${service.latency} ms`
											: service.up === null
												? 'Checking…'
												: 'No response'
									}}
								</span>
							</span>
						</div>
						<div :ref="(el) => setChartRef(service.key, el)" class="status-page__chart__plot"></div>
					</div>
				</div>
			</section>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import BreadcrumbsBar from '@/components/Common/BreadcrumbsBar.vue';
import StatusTable from '@/components/status/StatusTable.vue';
import Plotly from 'plotly.js-dist';
import okImage from '~/assets/images/status/status_ok_png.png';
import errorImage from '~/assets/images/status/status_error_png.png';

const runtimeConfig = useRuntimeConfig();
const CHECK_TIMEOUT_MS = 15000;

interface ServiceCheck {
	key: string;
	label: string;
	title: string;
	page: string;
	recommended: number;
	url: string;
	init: RequestInit;
	// Interprets the response; latency is the fetch time unless the server measured it
	evaluate: (
		response: Response,
		elapsed: string
	) => Promise<{ up: boolean; latency: string | null }>;
	up: boolean | null;
	latency: string | null;
}

interface ServiceStatus {
	service: string;
	status: boolean | null;
	response: string | null;
	class: string;
	page: string;
}

const vreUrl = `${runtimeConfig.public.VRE_URI}`;
const scientificUrl = `${runtimeConfig.public.SCIENTIFIC_SERVICE_URL}`;
const keycloakUrl = `${runtimeConfig.public.KEYCLOAK_HOST}`;
const observatoryUrl = `${runtimeConfig.public.OBSERVATORY_API_URL}`;

const services = ref<ServiceCheck[]>([
	{
		key: 'vre',
		label: 'VRE',
		title: 'VRE Services',
		page: vreUrl,
		recommended: 2000,
		url: `/api/status/vre`,
		init: { method: 'GET' },
		evaluate: async (response, elapsed) => {
			const data = await response.json();
			return { up: data.up === true, latency: data.up ? (data.latency ?? elapsed) : null };
		},
		up: null,
		latency: null,
	},
	{
		key: 'scientific',
		label: 'API',
		title: 'API',
		page: scientificUrl,
		recommended: 1000,
		url: `/api/status/scientific`,
		init: { method: 'GET' },
		evaluate: async (response, elapsed) => {
			const data = await response.json();
			return { up: data.up === true, latency: data.up ? (data.latency ?? elapsed) : null };
		},
		up: null,
		latency: null,
	},
	{
		key: 'keycloak',
		label: 'Auth',
		title: 'Auth Service',
		page: keycloakUrl,
		recommended: 2000,
		url: `/api/status/keycloak`,
		init: { method: 'GET' },
		evaluate: async (response, elapsed) => {
			const data = await response.json();
			return { up: data.up === true, latency: data.up ? (data.latency ?? elapsed) : null };
		},
		up: null,
		latency: null,
	},
	{
		key: 'observatory',
		label: 'Observatory',
		title: 'Observatory API',
		page: observatoryUrl,
		recommended: 1000,
		url: `${observatoryUrl}/stats/tools/count_total`,
		init: { method: 'GET', headers: { 'Content-Type': 'application/json' } },
		evaluate: async (response, elapsed) => {
			if (!response.ok) return { up: false, latency: elapsed };
			const data = await response.json();
			return { up: Array.isArray(data) ? data.length > 0 : !!data, latency: elapsed };
		},
		up: null,
		latency: null,
	},
]);

const isTableLoading = ref(true);
const chartRefs: Record<string, HTMLElement | null> = {};

const setChartRef = (key: string, el: unknown) => {
	chartRefs[key] = (el as HTMLElement | null) ?? null;
};

const globalStatus = computed(() => services.value.every((service) => service.up === true));

const statusGeneral = computed<ServiceStatus[]>(() =>
	services.value.map((service) => ({
		service: service.label,
		status: service.up,
		response: service.latency,
		class: service.up === false ? 'bg-red-500/50 dark:bg-red-400/50 animate-pulse' : '',
		page: service.page,
	}))
);

const checkService = async (service: ServiceCheck) => {
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
	const start = performance.now();
	try {
		const response = await fetch(service.url, { ...service.init, signal: controller.signal });
		const elapsed = (performance.now() - start).toFixed(3);
		const result = await service.evaluate(response, elapsed);
		service.up = result.up;
		service.latency = result.latency;
	} catch (error) {
		console.log(`Error checking ${service.label}: `, error);
		service.latency = null;
		service.up = false;
	} finally {
		clearTimeout(timeout);
	}
};

const drawChart = (service: ServiceCheck) => {
	const el = chartRefs[service.key];
	if (!el) return;

	const traceReal = {
		x: [service.latency !== null ? Number(service.latency) : null],
		y: [service.label],
		type: 'bar' as const,
		name: 'Real latency',
		marker: { color: 'rgb(11, 87, 159)', opacity: 0.7 },
		orientation: 'h' as const,
	};
	const traceRecommended = {
		x: [service.recommended],
		y: [service.label],
		type: 'bar' as const,
		name: 'Recommended maximum latency',
		marker: { color: 'rgb(204,204,204)', opacity: 0.5 },
		orientation: 'h' as const,
	};

	Plotly.newPlot(
		el,
		[traceRecommended, traceReal],
		{
			title: { text: 'Fetch Time per Service (ms)' },
			xaxis: { title: { text: 'Time (ms)' } },
			barmode: 'group',
			autosize: true,
			margin: { t: 50, r: 20, b: 50, l: 90 },
			legend: { orientation: 'h', y: -0.3 },
		},
		{ responsive: true, displayModeBar: false }
	);
};

const fetchAndPlot = async () => {
	isTableLoading.value = true;
	services.value.forEach((service) => {
		service.up = null;
		service.latency = null;
	});

	await Promise.all(services.value.map(checkService));
	isTableLoading.value = false;

	await nextTick();
	services.value.forEach(drawChart);
};

const routeArray = [{ label: 'Status', isActualRoute: true }];

onMounted(fetchAndPlot);

onBeforeUnmount(() => {
	Object.values(chartRefs).forEach((el) => el && Plotly.purge(el));
});
</script>

<style scoped lang="scss">
.status-ok {
	color: #a0c878;
}
.status-error {
	color: #e52020;
}
.status-pending {
	color: #94a3b8;
}
.status-page {
	&__title {
		font-size: 2rem;
		border-bottom: 1px solid rgb(226, 232, 240);
	}
	&__subtitle {
		font-size: 1.5rem;
		border-bottom: 1px solid rgb(226, 232, 240);
		margin-bottom: 1rem;
	}
	&__banner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		margin: 2rem 0 2.5rem;
		padding: 1.5rem 2rem;
		border-radius: 12px;
		background-color: rgba(11, 87, 159, 0.1);
		&--error {
			background-color: rgba(229, 32, 32, 0.08);
		}
		&__headline {
			display: flex;
			align-items: center;
			gap: 0.75rem;
			font-size: 1.5rem;
			font-weight: 700;
		}
		&__subtitle {
			margin: 0.5rem 0 1rem;
			font-size: 1rem;
			font-weight: 500;
		}
		&__img {
			height: 140px;
			width: auto;
			object-fit: contain;
			flex-shrink: 0;
		}
	}
	&__refresh {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 1rem;
		border-radius: 6px;
		border: 1px solid rgb(11, 87, 159);
		color: rgb(11, 87, 159);
		font-weight: 600;
		transition:
			background-color 0.2s,
			color 0.2s;
		&:hover:not(:disabled) {
			background-color: rgb(11, 87, 159);
			color: #fff;
		}
		&:disabled {
			opacity: 0.5;
			cursor: not-allowed;
		}
	}
	&__charts {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.5rem;
		@media (max-width: 1023px) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	&__chart {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 1.25rem 1.5rem;
		border-radius: 10px;
		box-shadow:
			rgba(0, 0, 0, 0.05) 0px 6px 24px 0px,
			rgba(0, 0, 0, 0.08) 0px 0px 0px 1px;
		&__title {
			display: flex;
			align-items: center;
			gap: 0.5rem;
			margin-bottom: 1rem;
			font-weight: 700;
		}
		&__plot {
			width: 100%;
			height: 300px;
		}
	}
	@media (max-width: 640px) {
		&__banner {
			flex-direction: column;
			align-items: flex-start;
			&__img {
				display: none;
			}
		}
	}
}
</style>
