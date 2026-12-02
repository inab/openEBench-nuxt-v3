<template>
	<div class="benchmarking-challenge">
		<BreadcrumbsBar :breadcrumbs-array="routeArray" />
		<div class="benchmarking-challenge container">
			<div class="benchmarking-challenge__header">
				<div class="benchmarking-challenge__title text-primaryOeb-500">
					{{ challenge.acronym }} ( {{ challenge._id }})
				</div>
				<UButton
					:to="participantsLink"
					icon="i-heroicons-cube"
					trailing-icon="i-heroicons-arrow-right-20-solid"
					class="benchmarking-challenge__participants-btn"
				>
					View participants
				</UButton>
			</div>
			<hr />
			<div class="benchmarking-challenge__subtitle">
				{{ challenge.name }}
			</div>
			<div class="benchmarking-challenge__body">
				<div v-if="chatAvailable" class="chatAvailable">
					<div v-if="itemSelected" class="benchmarking-challenge__body_dec text-gray-500 text-sm">
						<ChartDescriptionCard
							:type="itemSelected.visualization?.type ?? ''"
							:label="challenge.challenge_label"
						/>
					</div>
				</div>
				<div v-else class="empty-state-container">
					<span class="empty-state-text">No charts have been generated for this challenge</span>
					<div class="empty-img-wrapper">
						<emptyImg class="empty-img" viewBox="0 0 600 800" />
					</div>
				</div>
				<div v-if="chatAvailable" class="benchmarking-challenge__body__content text-sm">
					<h2 class="benchmarking-challenge__body__content__title text-h6 mt-8 mb-2">
						Choose the metrics you want to visualize in the diagram:
					</h2>
					<div class="benchmarking-challenge__body__content__graphs">
						<CustomTabs :data="items" :metrics="metrics" @change="itemSelected = $event" />
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { challengeAPI, getGraphData } from '~~/api/challengeAPI';
import ChallengeObj from '~~/models/ChallengeObj';
import ChartDescriptionCard from '@/components/Cards/ChartDescriptionCard.vue';
import CustomTabs from '@/components/Widgets/CustomTabs.vue';
import BreadcrumbsBar from '@/components/Common/BreadcrumbsBar.vue';
import { useCommunity } from '~~/stores/community';
import emptyImg from '~/assets/images/illustrations/empty-state.svg?component';
import type {
	ChallengeApiResponse,
	ChallengeDataset,
	ChallengeInfo,
	ChallengeParticipant,
	EventWithChallenges,
	GraphData,
	GraphMetric,
} from '~~/types/pages-types';

const route = useRoute();
const communityStore = useCommunity();
const communityId: string = route.params.community as string;
const eventsObj: EventWithChallenges[] = communityStore.getEvents;
const challengeId = route.params.challenge;
const chatAvailable = ref<boolean>(false);
const datasets = ref<ChallengeDataset[]>([]);
const participants = ref<ChallengeParticipant[]>([]);
const metrics = ref<GraphMetric[]>([]);
const challenge = ref<ChallengeInfo>({ _id: '', acronym: '', name: '', challenge_label: '' });
const itemSelected = ref<GraphData | null>(null);
const items = ref<GraphData[]>([]);

await challengeAPI(challengeId).then(async (response) => {
	const challengeObj = new ChallengeObj(challengeId, (response as ChallengeApiResponse).data);
	challengeObj.formatData();
	challenge.value = challengeObj.getChallenge();
	metrics.value = challengeObj.getMetrics();
	datasets.value = challengeObj.getDatasets();
	participants.value = Object.values(challengeObj.getParticipants());
	items.value = [];

	console.log('datasets.value:', datasets.value);

	for (const [_key, dataset] of Object.entries(datasets.value)) {
		const graphData = await getGraphData(dataset);
		const datalink = dataset?.datalink ?? dataset?.datalinks?.[0];

		console.log('dataset:', dataset._id, 'graphData:', graphData);

		if (!graphData || !graphData.visualization || !datalink) {
			console.log('Skipping dataset (no graphData or visualization):', dataset._id);
			continue;
		}

		graphData.challenge_participants = graphData.challenge_participants ?? [];

		datalink.inline_data = JSON.stringify(graphData);

		const visualization = graphData.visualization;
		let label = '';

		const type = visualization?.type?.toLowerCase();
		if (type === 'box-plot') {
			label = visualization.available_metrics?.[0] || 'box-plot';
		} else if (type === '2d-plot') {
			label = `${visualization?.x_axis ?? 'X'} + ${visualization?.y_axis ?? 'Y'}`;
		} else {
			label = visualization?.metric || 'visualización';
		}

		const item = {
			_id: dataset._id,
			key: dataset._id,
			label: label,
			data: dataset,
			challenge_participants: graphData.challenge_participants,
			visualization: graphData.visualization,
		};

		items.value.push(item);
	}

	chatAvailable.value = items.value.length > 0;
	console.log('Final items.value:', items.value, 'chatAvailable:', chatAvailable.value);

	itemSelected.value = items.value[0] ?? null;
});

const { data: community } = await useAsyncData(`challenge-community-${communityId}`, () => {
	if (communityStore.communityId === communityId) {
		return communityStore.getCommunityData;
	}

	return communityStore.requestCommunityData(communityId);
});

const currentEvent = computed(() => {
	const selectedEvent = communityStore.getCurrentEvent;
	if (!selectedEvent && eventsObj.length > 0) {
		const firstEvent = eventsObj[0];
		communityStore.setCurrentEvent(firstEvent);
		return firstEvent;
	}
	return selectedEvent as EventWithChallenges;
});

const communityAcronym = computed(() => (community.value as { acronym?: string } | null)?.acronym);

const fromProjects = computed(
	() => route.path.startsWith('/projects/') || route.query.from === 'projects'
);

const participantsLink = computed(() => {
	if (route.path.startsWith('/projects/')) {
		return `/projects/${communityId}/${challengeId}/participants`;
	}
	const base = `/benchmarking/${communityId}/${challengeId}/participants`;
	return fromProjects.value ? `${base}?from=projects` : base;
});

const routeArray = computed(() => {
	if (fromProjects.value) {
		// Breadcrumbs when coming from Project Spaces
		return [
			{
				label: 'Project Spaces',
				isActualRoute: false,
				route: '/projects',
			},
			{
				label: communityAcronym.value ?? communityId,
				isActualRoute: false,
				route: `/projects/${communityId}`,
			},
			{
				label: 'Challenge ' + challenge.value.acronym + ' ' + challengeId,
				isActualRoute: true,
			},
		];
	}

	// Original breadcrumbs when coming from benchmarking
	return [
		{
			label: 'Benchmarking Communities',
			isActualRoute: false,
			route: '/benchmarking',
		},
		{
			label: (communityAcronym.value ?? communityId) + ' ' + 'Events',
			isActualRoute: false,
			route: '/benchmarking/' + communityId + '/events',
		},
		{
			label: currentEvent.value?.name,
			isActualRoute: false,
			route: '/benchmarking/' + communityId + '?event=' + currentEvent.value?._id,
		},
		{
			label: 'Challenge ' + challenge.value.acronym + ' ' + challengeId,
			isActualRoute: true,
		},
	];
});
</script>

<style scoped lang="scss">
.benchmarking-challenge {
	&__header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 8px;
	}

	&__participants-btn,
	&__participants-btn:hover {
		text-decoration: none;
	}

	&__title {
		font-size: 32px;
		font-weight: 500;
		padding-bottom: 5px;
		line-height: 1.5rem;
		letter-spacing: 0.0073529412em !important;
	}

	&__subtitle {
		font-size: 18px;
		font-weight: 400;
		padding-bottom: 5px;
		color: black;
	}

	&__body {
		padding-top: 30px;

		&__content {
			&__title {
				font-size: 18px;
				font-weight: 400;
				padding-bottom: 5px;
				color: black;
			}
		}
	}

	.benchmarking-challenge__body__content__chips {
		white-space: normal;
		flex-wrap: wrap;
		max-width: 100%;
		display: flex;
		transition: 0.3s cubic-bezier(0.25, 0.8, 0.5, 1);
		flex: 1 0 auto;
		gap: 10px;
	}
}

hr {
	opacity: 0.1;
}

.empty-state-container {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 2rem;
	text-align: center;
	width: 100%;
	min-height: 300px;
	gap: 1.5rem;
	color: #555;
}

.empty-state-text {
	font-size: 1.2rem;
	font-weight: 500;
}

.empty-img-wrapper {
	display: flex;
	justify-content: center;
	align-items: center;
	max-width: 400px;
	width: 100%;
}

.empty-img {
	width: 100%;
	height: auto;
}
</style>
