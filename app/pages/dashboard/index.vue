<template>
	<div class="dashboard">
		<div class="w-100 container">
			<div class="dashboard__header">
				<div class="dashboard__header__title">
					<h2 class="text-primaryOeb-500">{{ getGreeting() }}</h2>
				</div>
				<div class="dashboard__header__description text-gray-500">
					Welcome to the OpenEBench Dashboard! Here you can monitor, optimize and administer your
					applications in real-time with an intuitive interface that allows you to explore various
					indicators and metrics for improving efficiency. Don't hesitate to navigate through the
					functions and options of the control panel to make OpenEBench a valuable tool for your
					projects.
				</div>
			</div>
			<div
				v-if="metricsStatus === 'error' || communitiesStatus === 'error'"
				class="dashboard-notice"
			>
				<div class="dashboard-notice__content">
					<div role="alert">
						<h3>Some dashboard data could not be loaded</h3>
						<p>The following actions are unavailable until the data can be loaded:</p>
						<ul>
							<li v-for="action in unavailableActions" :key="action">{{ action }}</li>
						</ul>
					</div>
					<div class="dashboard-notice__actions">
						<UButton type="button" variant="outline" @click="retryDashboardData">Try again</UButton>
						<SupportContact area="Dashboard" />
					</div>
				</div>
			</div>
			<div class="dashboard__body row g-4 mb-4">
				<div class="col-12 col-md-6 col-xl-4">
					<UCard
						class="dashboard__body__card"
						:ui="{
							header: 'px-4 py-3 sm:px-6',
						}"
					>
						<template #header>
							<div class="dashboard__body__card__header d-flex justify-content-between">
								Create Submission
							</div>
						</template>
						<div class="row g-3 dashboard-card-content">
							<div class="col-5 dashboard-card-illustration">
								<div class="dashboard-card-illustration__frame">
									<img
										src="~/assets/images/dashboard/submission.jpg"
										alt="Submission illustration"
									/>
								</div>
							</div>
							<div class="col-7 col-separator">
								<div class="">
									Explore your submitted content, check approvals, and find resources for future
									contributions.
								</div>
								<p
									v-if="sharedServiceDisabled && !sharedServiceLoading"
									class="dashboard-unavailable"
								>
									{{ sharedServiceMessage }}
								</p>
								<div class="dashboard__body__card__link">
									<DashboardAction
										to="/dashboard/submission"
										label="Create submission"
										:loading="sharedServiceLoading"
										:disabled="sharedServiceDisabled"
									/>
								</div>
							</div>
						</div>
					</UCard>
				</div>
				<div class="col-12 col-md-6 col-xl-4">
					<UCard
						class="dashboard__body__card"
						:ui="{
							header: 'px-4 py-3 sm:px-6',
						}"
					>
						<template #header>
							<div class="dashboard__body__card__header d-flex justify-content-between">
								Your submissions list
							</div>
						</template>
						<div class="row g-3 dashboard-card-content">
							<div class="col-5 dashboard-card-illustration">
								<div class="dashboard-card-illustration__frame">
									<img
										src="~/assets/images/dashboard/contribute.jpg"
										alt="Submission history illustration"
									/>
								</div>
							</div>
							<div class="col-7 col-separator">
								<div class="">
									Explore your submitted content, check approvals, and find resources for future
									contributions.
								</div>
								<p
									v-if="sharedServiceDisabled && !sharedServiceLoading"
									class="dashboard-unavailable"
								>
									{{ sharedServiceMessage }}
								</p>
								<div class="dashboard__body__card__link">
									<DashboardAction
										to="/dashboard/submission-list"
										label="View submission"
										:loading="sharedServiceLoading"
										:disabled="sharedServiceDisabled"
									/>
								</div>
							</div>
						</div>
					</UCard>
				</div>
				<div class="col-12 col-md-6 col-xl-4">
					<UCard
						class="dashboard__body__card"
						:ui="{
							header: 'px-4 py-3 sm:px-6',
						}"
					>
						<template #header>
							<div class="dashboard__body__card__header d-flex justify-content-between">
								Contribute to a community
							</div>
						</template>
						<div class="row g-3 dashboard-card-content">
							<div class="col-5 dashboard-card-illustration">
								<div class="dashboard-card-illustration__frame">
									<img
										src="~/assets/images/dashboard/contribute_2.jpg"
										alt="Community contribution illustration"
									/>
								</div>
							</div>
							<div class="col-7 col-separator">
								<div class="">
									Become an active contributor! Apply to join a community and help drive innovation
									in software evaluation.
								</div>
								<p
									v-if="sharedServiceDisabled && !sharedServiceLoading"
									class="dashboard-unavailable"
								>
									{{ sharedServiceMessage }}
								</p>
								<div class="dashboard__body__card__link">
									<DashboardAction
										to="/dashboard/contribute"
										label="Contribute"
										:loading="sharedServiceLoading"
										:disabled="sharedServiceDisabled"
									/>
								</div>
							</div>
						</div>
					</UCard>
				</div>
			</div>
			<div class="dashboard__body row g-4 mb-4">
				<div class="col-12 col-lg-6">
					<UCard
						class="dashboard__body__card"
						:ui="{
							header: 'px-4 py-3 sm:px-6',
						}"
					>
						<template #header>
							<div class="dashboard__body__card__header d-flex justify-content-between">
								Communities
								<span class="text-gray-500"
									>Total: {{ communitiesStatus === 'success' ? totalCommunities : '—' }}</span
								>
							</div>
						</template>
						<div class="row g-3 dashboard-card-content">
							<div class="col-5 dashboard-card-illustration">
								<div class="dashboard-card-illustration__frame">
									<img src="~/assets/images/dashboard/entries.png" alt="Communities illustration" />
								</div>
							</div>
							<div class="col-7 col-separator">
								<div class="">
									Here you can find information about the communities you are part of, as well as
									the tools available to you.
								</div>
								<p
									v-if="communitiesMessage && communitiesStatus !== 'loading'"
									class="dashboard-unavailable"
								>
									{{ communitiesMessage }}
								</p>
								<div class="dashboard__body__card__link">
									<DashboardAction
										to="/dashboard/projects_communities"
										label="Projects & Communities"
										:loading="communitiesStatus === 'loading'"
										:disabled="communitiesDisabled"
									/>
								</div>
							</div>
						</div>
					</UCard>
				</div>
				<div class="col-12 col-lg-6">
					<UCard
						class="dashboard__body__card"
						:ui="{
							header: 'px-4 py-3 sm:px-6',
						}"
					>
						<template #header>
							<div class="dashboard__body__card__header d-flex justify-content-between">
								Communications
								<span class="text-gray-500">Total: 2</span>
							</div>
						</template>
						<div class="row g-3 dashboard-card-content">
							<div class="col-5 dashboard-card-illustration">
								<div class="dashboard-card-illustration__frame">
									<img
										src="~/assets/images/dashboard/notifications.jpg"
										alt="Communications illustration"
									/>
								</div>
							</div>
							<div class="col-7 col-separator">
								<div class="">
									Here you can find information about your communications, including available tools
									and channels to stay connected.
								</div>
								<p
									v-if="sharedServiceDisabled && !sharedServiceLoading"
									class="dashboard-unavailable"
								>
									{{ sharedServiceMessage }}
								</p>
								<div class="dashboard__body__card__link">
									<DashboardAction
										to="/dashboard/communications"
										label="See Communications"
										:loading="sharedServiceLoading"
										:disabled="sharedServiceDisabled"
									/>
								</div>
							</div>
						</div>
					</UCard>
				</div>
			</div>
			<div class="dashboard__body row">
				<div class="col-12">
					<UCard
						class="dashboard__body__card"
						:ui="{
							header: 'px-4 py-3 sm:px-6',
						}"
					>
						<template #header>
							<div class="dashboard__body__card__header d-flex justify-content-between">
								Metrics
								<span class="text-gray-500"
									>Total: {{ metricsStatus === 'success' ? totalMetrics : '—' }}</span
								>
							</div>
						</template>
						<div class="w-100">
							<div class="row g-4 dashboard-metrics">
								<div class="col-12 col-sm-4 col-lg-3">
									<div class="dashboard-metrics__image">
										<img
											src="~/assets/images/dashboard/22821946_Na_Dec_02.jpg"
											alt="Metrics illustration"
										/>
									</div>
								</div>
								<div class="col-12 col-sm-8 col-lg-4 col-separator">
									<div>
										Explore the metrics used by communities to assess tools and compare benchmarking
										results.
									</div>
									<p
										v-if="metricsMessage && metricsStatus !== 'loading'"
										class="dashboard-unavailable"
									>
										{{ metricsMessage }}
									</p>
									<div class="dashboard__body__card__link">
										<DashboardAction to="/dashboard/metrics/plots" label="Plots Playground" />
										<DashboardAction
											to="/dashboard/metrics"
											label="Explore Metrics"
											:loading="metricsStatus === 'loading'"
											:disabled="metricsStatus !== 'success' || totalMetrics === 0"
										/>
									</div>
								</div>
								<div class="col-12 col-lg-5">
									<div class="row g-3">
										<div class="col-6 card-row">
											<div class="card-row-wrapper">
												<div class="card-plot-title">
													<h3>Bar plots</h3>
													<div class="card-plot-title-sub">
														<span
															>{{
																metricsStatus === 'success' ? (metricsByType[0]?.total ?? 0) : '—'
															}}
															plots</span
														>
														<div class="card-plot-img">
															<BarSvg />
														</div>
													</div>
												</div>
											</div>
										</div>
										<div class="col-6 card-row">
											<div class="card-row-wrapper">
												<div class="card-plot-title">
													<h3>Scatter plot</h3>
													<div class="card-plot-title-sub">
														<span
															>{{
																metricsStatus === 'success' ? (metricsByType[1]?.total ?? 0) : '—'
															}}
															plots</span
														>
														<div class="card-plot-img">
															<ScatterSvg />
														</div>
													</div>
												</div>
											</div>
										</div>
										<div class="col-6 card-row">
											<div class="card-row-wrapper">
												<div class="card-plot-title">
													<h3>Line plot</h3>
													<div class="card-plot-title-sub">
														<span
															>{{
																metricsStatus === 'success' ? (metricsByType[2]?.total ?? 0) : '—'
															}}
															plots</span
														>
														<div class="card-plot-img">
															<LineSvg />
														</div>
													</div>
												</div>
											</div>
										</div>
										<div class="col-6 card-row">
											<div class="card-row-wrapper">
												<div class="card-plot-title">
													<h3>Box plot</h3>
													<div class="card-plot-title-sub">
														<span
															>{{
																metricsStatus === 'success' ? (metricsByType[3]?.total ?? 0) : '—'
															}}
															plots</span
														>
														<div class="card-plot-img">
															<BoxSvg />
														</div>
													</div>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</UCard>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useUser } from '~~/stores/user';
import { definePageMeta } from '#imports';
import BarSvg from '@/assets/images/plots/bar-chart.svg?component';
import ScatterSvg from '@/assets/images/plots/scatter-chart.svg?component';
import LineSvg from '@/assets/images/plots/line-chart.svg?component';
import BoxSvg from '@/assets/images/plots/box-chart.svg?component';
import DashboardAction from '@/components/Dashboard/DashboardAction.vue';
import SupportContact from '@/components/Common/SupportContact.vue';

definePageMeta({
	middleware: 'require-auth',
	auth: {
		authenticatedOnly: true,
		navigateUnauthenticatedTo: '/login-required',
	},
});

defineExpose({
	countTotalMetrics,
});

const { data, status } = useAuth();

const userStore = useUser();
const runtimeConfig = useRuntimeConfig();
const totalMetrics = ref(0);
const totalTools = ref(0);
const totalCommunities = ref(0);
const totalContacts = ref(0);
const metricsStatus = ref<'loading' | 'success' | 'error'>('loading');
const communitiesStatus = ref<'loading' | 'success' | 'error'>('loading');
const metricsByType = ref([
	{ name: 'Bar Plot', total: 0 },
	{ name: 'Scatter Plot', total: 0 },
	{ name: 'Line Plot', total: 0 },
	{ name: 'Box Plot Plot', total: 0 },
]);

const communitiesByStatus = ref<Record<string, number>>({});
const token = computed(() => data.value?.accessToken || '');
const isAdmin = computed(() =>
	userStore.getUserCommunitiesRoles.some((role: { role: string }) => role.role === 'admin')
);
const sharedServiceLoading = computed(
	() => metricsStatus.value === 'loading' || communitiesStatus.value === 'loading'
);
const sharedServiceDisabled = computed(
	() =>
		sharedServiceLoading.value ||
		(metricsStatus.value === 'error' && communitiesStatus.value === 'error')
);
const sharedServiceMessage = computed(() =>
	metricsStatus.value === 'loading' || communitiesStatus.value === 'loading'
		? 'Checking dashboard availability...'
		: 'Dashboard data is unavailable. Try again before continuing.'
);
const communitiesDisabled = computed(
	() => communitiesStatus.value !== 'success' || (totalCommunities.value === 0 && !isAdmin.value)
);
const communitiesMessage = computed(() => {
	if (communitiesStatus.value === 'loading') return 'Checking projects and communities...';
	if (communitiesStatus.value === 'error') return 'Projects and communities could not be loaded.';
	if (totalCommunities.value === 0) return 'No projects or communities are available.';
	return '';
});
const metricsMessage = computed(() => {
	if (metricsStatus.value === 'loading') return 'Checking metrics...';
	if (metricsStatus.value === 'error') return 'Metrics could not be loaded.';
	if (totalMetrics.value === 0) return 'No metrics are available.';
	return '';
});
const unavailableActions = computed(() => {
	const actions: string[] = [];
	if (communitiesStatus.value === 'error') actions.push('Projects & Communities');
	if (metricsStatus.value === 'error') actions.push('Explore Metrics');
	if (metricsStatus.value === 'error' && communitiesStatus.value === 'error') {
		actions.push('Create submission', 'View submission', 'Contribute', 'See Communications');
	}
	return actions;
});

const userName = computed(() => {
	return data.value?.user?.name || '';
});

watch(
	[status, data],
	([authStatus, session]) => {
		if (authStatus === 'authenticated' && userStore.getUserCommunitiesRoles.length === 0) {
			const roles = session?.oeb_roles;
			if (Array.isArray(roles) && roles.every((role): role is string => typeof role === 'string')) {
				userStore.setUserCommunitiesRoles(roles);
			}
		}
	},
	{ immediate: true }
);

interface StagedMetric {
	representation_hints?: {
		visualization?: unknown;
		optimization?: unknown;
		[key: string]: unknown;
	};
}

async function countTotalMetrics() {
	metricsStatus.value = 'loading';
	try {
		const response = await $fetch<StagedMetric[]>(
			scientificServiceUrl(runtimeConfig.public.SCIENTIFIC_SERVICE_URL, 'staged/Metrics'),
			{
				headers: {
					Authorization: `Bearer ${token.value}`,
					Accept: 'application/json',
				},
				method: 'GET',
			}
		);

		const data = await response;
		if (!Array.isArray(data)) throw new Error('Invalid metrics response: expected an array');
		totalMetrics.value = data.length;
		await getMetricsByType(data);
		metricsStatus.value = 'success';
		return data;
	} catch (error) {
		console.error('Error:', error);
		metricsStatus.value = 'error';
	}
}

async function countTotalTools() {
	try {
		const response = await $fetch<unknown[]>(
			scientificServiceUrl(runtimeConfig.public.SCIENTIFIC_SERVICE_URL, 'staged/Tool'),
			{
				headers: {
					Authorization: `Bearer ${token.value}`,
					Accept: 'application/json',
				},
				method: 'GET',
			}
		);

		const data = await response;
		totalTools.value = data.length;
	} catch (error) {
		console.error('Error:', error);
	}
}

async function countTotalCommunities() {
	communitiesStatus.value = 'loading';
	try {
		const response = await $fetch<{ status?: string }[]>(
			scientificServiceUrl(runtimeConfig.public.SCIENTIFIC_SERVICE_URL, 'staged/Community'),
			{
				headers: {
					Authorization: `Bearer ${token.value}`,
					Accept: 'application/json',
				},
				method: 'GET',
			}
		);

		const data = await response;
		if (!Array.isArray(data)) throw new Error('Invalid communities response: expected an array');

		totalCommunities.value = data.length;
		const grouped = data.reduce((acc: Record<string, number>, community) => {
			const status = community.status || 'unknown';
			acc[status] = (acc[status] || 0) + 1;
			return acc;
		}, {});

		communitiesByStatus.value = grouped;
		communitiesStatus.value = 'success';
	} catch (error) {
		console.error('Error:', error);
		communitiesStatus.value = 'error';
	}
}

async function countTotalContacts() {
	try {
		const response = await $fetch<unknown[]>(
			scientificServiceUrl(runtimeConfig.public.SCIENTIFIC_SERVICE_URL, 'staged/Contact'),
			{
				headers: {
					Authorization: `Bearer ${token.value}`,
					Accept: 'application/json',
				},
				method: 'GET',
			}
		);

		const data = await response;
		totalContacts.value = data.length;
	} catch (error) {
		console.error('Error:', error);
	}
}

async function getMetricsByType(metrics: StagedMetric[]) {
	metricsByType.value.forEach((metric) => {
		metric.total = 0;
	});
	const typeMap = {
		visualization: 'Bar Plot',
		optimization: 'Scatter Plot',
		visualizationBox: 'Box Plot',
		visualizationLine: 'Line Plot',
	};

	metrics.forEach((metric: StagedMetric) => {
		if (metric.representation_hints && metric.representation_hints.visualization) {
			const type = metricsByType.value.find((item) => item.name === typeMap.visualization);
			if (type) {
				type.total += 1;
			}
		} else if (metric.representation_hints && metric.representation_hints.optimization) {
			const type = metricsByType.value.find((item) => item.name === typeMap.optimization);
			if (type) {
				type.total += 1;
			}
		}
	});
}

function getGreeting(): string {
	const hour = new Date().getHours();
	if (hour < 12) return `Good morning, ${userName.value}`;
	else if (hour < 18) return `Good afternoon, ${userName.value}`;
	else return `Good evening, ${userName.value}`;
}

function retryDashboardData() {
	if (!token.value) return;
	if (metricsStatus.value === 'error') void countTotalMetrics();
	if (communitiesStatus.value === 'error') void countTotalCommunities();
}

watch(
	token,
	(newValue) => {
		if (newValue) {
			countTotalCommunities();
			countTotalContacts();
			countTotalTools();
			countTotalMetrics();
		}
	},
	{ immediate: true }
);
</script>

<style lang="scss">
.dashboard {
	.container {
		padding: 1rem;
	}
	&__header {
		&__title {
			padding-bottom: 20px;
			padding-top: 20px;
			h2 {
				border-color: rgb(226, 232, 240, 1);
				border-bottom-width: 1px;
			}
		}
		&__description {
			padding-bottom: 50px;
			font-size: 16px;
		}
	}
	&__body {
		&__card {
			box-shadow:
				rgba(0, 0, 0, 0.05) 0px 6px 24px 0px,
				rgba(0, 0, 0, 0.08) 0px 0px 0px 1px !important;
			min-height: 320px;
			height: 100%;
			display: flex;
			flex-direction: column;
			transition:
				transform 0.2s ease,
				box-shadow 0.2s ease;
			@media (hover: hover) {
				&:hover {
					transform: translateY(-4px);
					box-shadow:
						rgba(0, 0, 0, 0.1) 0px 10px 28px 0px,
						rgba(0, 0, 0, 0.1) 0px 0px 0px 1px !important;
				}
			}
			@media (prefers-reduced-motion: reduce) {
				transition: none;
				&:hover {
					transform: none;
				}
			}
			> [data-slot='body'] {
				display: flex;
				flex: 1;
				flex-direction: column;
			}
			&__header {
				font-size: 20px;
				font-weight: 600;
				color: var(--color-primary-500);
				& span {
					font-size: 18px;
					font-weight: 500;
					color: var(--color-gray-500);
				}
			}
			&__link {
				margin-top: auto;
				padding-top: 1.25rem;
				display: flex;
				flex-wrap: wrap;
				gap: 0.5rem;
			}
			& img {
				max-width: 100%;
				max-height: 150px;
				object-fit: contain;
			}
		}
	}
	.dashboard-card-content {
		flex: 1;
	}
	.dashboard-card-illustration {
		display: flex;
		align-items: center;
	}
	.dashboard-card-illustration__frame {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		min-height: 150px;
		padding: 0.75rem;
		border-radius: 0.75rem;
		background: #f5f9fc;
	}
	.dashboard__body__card .dashboard-card-illustration img {
		width: 100%;
		max-height: 150px;
	}
	.dashboard-metrics__image {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0.75rem;
		border-radius: 0.75rem;
		background: #f5f9fc;
	}
	.dashboard__body__card .dashboard-metrics__image img {
		width: 100%;
		max-height: 190px;
	}
	.col-separator {
		display: flex;
		flex-direction: column;
	}

	.dashboard-unavailable {
		margin: 0.75rem 0 0;
		color: #5a6875;
		font-size: 0.875rem;
	}
	.dashboard-notice {
		margin-bottom: 1.5rem;
		padding: 1rem 1.25rem;
		border: 1px solid #f0d892;
		border-radius: 0.75rem;
		background: #fff9e9;
		color: #664d03;
	}
	.dashboard-notice h3 {
		margin: 0 0 0.5rem;
		font-size: 1.125rem;
		font-weight: 600;
	}
	.dashboard-notice p {
		margin: 0 0 0.5rem;
	}
	.dashboard-notice ul {
		margin: 0 0 1rem;
		padding-left: 1.25rem;
		list-style: disc;
	}
	.dashboard-notice__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 0.75rem;
	}
	.card-plot-title {
		width: 100%;
		h3 {
			font-size: 14px;
		}
	}
	.card-plot-title-sub {
		font-size: 16px;
		font-weight: 600;
		color: var(--color-primary-500);
		width: 100%;
		display: flex;
		justify-content: center;
		gap: 30px;
		padding: 5px 10px;
	}
	.card-plot-img {
		display: flex;
		justify-content: center;
		align-content: center;
		svg {
			width: 30px;
			height: 30px;
		}
	}
	.card-row-wrapper {
		box-shadow:
			rgba(0, 0, 0, 0.02) 0px 1px 3px 0px,
			rgba(27, 31, 35, 0.15) 0px 0px 0px 1px;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		padding: 5px 10px;
		height: 100%;
		text-align: center;
		border-radius: 0.5rem;
	}
}
</style>
