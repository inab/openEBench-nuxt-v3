<template>
	<div class="benchmarking-participant">
		<BreadcrumbsBar :breadcrumbs-array="routeArray" />
		<div class="container">
			<div class="benchmarking-participant__title text-primaryOeb-500">
				{{ challenge.acronym }} ( {{ challenge._id }})
			</div>
			<hr />
			<div class="benchmarking-challenge__subtitle">
				<i>{{ challenge.name }}</i>
			</div>

			<div v-if="pending" class="benchmarking-participant__skeleton"></div>
			<p class="text">
				List of tools participating in the challenge, together with a summary of the metrics
				obtained.
			</p>
			<div v-if="participants?.length > 0" class="">
				<div v-if="pending" class=""></div>
				<div v-else class="">
					<ChallengeParticipantMetricsTable :metrics-table="metricsTable" />
				</div>
				<div v-if="pending" class="">
					<USkeleton class="h-12 w-12 rounded-full" />
				</div>
				<div v-else class="">
					<h2 class="choosetext">
						Choose one of the {{ participants.length }} participants whose metrics you want to
						visualize in the radar plot:
					</h2>
				</div>
			</div>
			<div v-else class="">
				<noDataAvailable :id="null" description="No participants and metrics available." />
			</div>
			<div class="chart-image text--secondary" align="center" color="rgba(0, 0, 0, 0.6)">
				<CustomTabs :data="itemsObjList" :metrics="metrics" />
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ChallengeParticipantMetricsTable from '@/components/Challenges/ChallengeParticipantMetricsTable.vue';
import { challengeAPI } from '~~/api/challengeAPI';
import ChallengeObj from '~~/models/ChallengeObj';
import noDataAvailable from '@/layouts/noDataAvailableCard.vue';
import CustomTabs from '@/components/Widgets/CustomTabs.vue';
import BreadcrumbsBar from '@/components/Common/BreadcrumbsBar.vue';
import { useCommunity } from '~~/stores/community';
import type {
	ChallengeApiResponse,
	ChallengeDataset,
	ChallengeInfo,
	ChallengeParticipant,
	EventWithChallenges,
	GraphMetric,
	InlineData,
	MetricsTable,
	ParticipantAssessment,
	ParticipantRadarItem,
} from '~~/types/pages-types';

const METRIC_ID_KEY = 'level_2:metric_id';

const route = useRoute();
const challengeId = route.params.challenge ?? route.params.id;
const communityStore = useCommunity();
const communityId: string = route.params.community as string;
const eventsObj: EventWithChallenges[] = communityStore.getEvents;

const datasets = ref<ChallengeDataset[]>([]);
const participants = ref<ChallengeParticipant[]>([]);
const metrics = ref<GraphMetric[]>([]);
const challenge = ref<ChallengeInfo>({ _id: '', acronym: '', name: '', challenge_label: '' });

const selectedParticipant = ref('');

const itemSelected = ref<ParticipantRadarItem | null>(null);

let itemObj: ParticipantRadarItem = {
	_id: '',
	name: '',
	key: '',
	label: '',
	dates: '',
	dataset_contact_ids: '',
	inline_data: {
		challenge_participants: [],
		visualization: {},
	},
};

const itemsObjList: ParticipantRadarItem[] = [];

await challengeAPI(challengeId).then((response) => {
	const challengeObj = new ChallengeObj(challengeId, (response as ChallengeApiResponse).data);
	challengeObj.formatData();
	challenge.value = challengeObj.getChallenge();
	metrics.value = challengeObj.getMetrics();
	datasets.value = challengeObj.getDatasets();
	participants.value = Object.values(challengeObj.getParticipants());
	participants.value = Object.values(participants.value);

	if (participants.value.length > 0) {
		for (const [_key, value] of Object.entries(participants.value)) {
			const dates =
				value.assessments.find(
					(assessment) => assessment.datalink?.inline_data && assessment.dates?.modification
				)?.dates ?? null;
			itemObj = {
				_id: value._id,
				key: value._id,
				name: value.participant_label,
				label: value.participant_label,
				dates,
				dataset_contact_ids: '',
				inline_data: {
					challenge_participants: [],
					visualization: {
						type: 'radar-plot',
						schema_url: value.datalink?.uri ?? null,
						dates,
					},
				},
			};
			value.assessments.forEach((assessment: ParticipantAssessment) => {
				if (!assessment.datalink?.inline_data) {
					return;
				}
				const item = {
					key: value._id,
					value: assessment.datalink.inline_data.value,
					error: assessment.datalink.inline_data.error,
					label: assessment._metadata ? assessment._metadata[METRIC_ID_KEY] : '',
				};
				itemObj.inline_data.challenge_participants.push(item);
			});
			itemsObjList.push(itemObj);
		}

		itemSelected.value = itemsObjList[0] ?? null;
	}
});

const metricsTable: MetricsTable = getMetricsTable();

if (metricsTable.participants.length > 0) {
	selectedParticipant.value = metricsTable.participants[0]!._id;
}

function getMetricsTable() {
	// Gather the metrics
	const metricsIdsDict: Record<
		string,
		{ metric: GraphMetric; participants: Record<string, InlineData> }
	> = {};
	for (const [_key, participant] of Object.entries(participants.value)) {
		participant.assessments.forEach((assessment) => {
			const rawMetricsId = assessment.depends_on.metrics_id;
			if (typeof rawMetricsId !== 'string' && !(rawMetricsId instanceof String)) {
				return;
			}
			const metricsId = String(rawMetricsId);

			// This metric value is unavailable or hidden for some reason
			const inlineData = assessment.datalink?.inline_data;
			if (!inlineData || inlineData.hide) {
				return;
			}

			if (!(metricsId in metricsIdsDict)) {
				metricsIdsDict[metricsId] = {
					metric: { _id: metricsId },
					participants: {},
				};
			}
			metricsIdsDict[metricsId]!.participants[participant._id] = inlineData;
		});
	}

	for (const [_key, participant] of Object.entries(participants.value)) {
		participant.assessments.forEach((assessment) => {
			const rawMetricsId = assessment.depends_on.metrics_id;
			if (typeof rawMetricsId !== 'string' && !(rawMetricsId instanceof String)) {
				return;
			}
			const metricsId = String(rawMetricsId);

			// This metric value is unavailable or hidden for some reason
			const inlineData = assessment.datalink?.inline_data;
			if (!inlineData || inlineData.hide) {
				return;
			}

			if (!(metricsId in metricsIdsDict)) {
				metricsIdsDict[metricsId] = {
					metric: { _id: metricsId },
					participants: {},
				};
			}
			metricsIdsDict[metricsId]!.participants[participant._id] = inlineData;
		});
	}

	// And their metadata
	metrics.value.forEach((metric) => {
		if (metric._id in metricsIdsDict) {
			metricsIdsDict[metric._id]!.metric = metric;
		}
	});

	const sortedMetricsIds = Object.keys(metricsIdsDict).sort();

	const dataMatrix = participants.value.map((participant) => {
		return sortedMetricsIds.map((metricsId) => {
			if (
				!(metricsId in metricsIdsDict) ||
				!(participant._id in metricsIdsDict[metricsId]!.participants)
			) {
				return null;
			}

			return metricsIdsDict[metricsId]!.participants[participant._id];
		});
	});

	return {
		participants: participants.value,
		metrics: sortedMetricsIds.map((mI) => metricsIdsDict[mI]!.metric),
		dataMatrix,
	};
}

const { data: community, pending } = await useAsyncData(
	`participants-community-${communityId}`,
	() => {
		if (communityStore.communityId === communityId) {
			return communityStore.getCommunityData;
		}

		return communityStore.requestCommunityData(communityId);
	}
);

const currentEvent = computed(() => {
	const selectedEvent = communityStore.getCurrentEvent;

	// If no event is selected, select the first available event.
	if (!selectedEvent && eventsObj.length > 0) {
		const firstEvent = eventsObj[0];
		communityStore.setCurrentEvent(firstEvent);
		return firstEvent;
	}
	return selectedEvent as EventWithChallenges;
});

const fromProjects = computed(
	() => route.path.startsWith('/projects/') || route.query.from === 'projects'
);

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
				label: (community.value as { acronym?: string } | null)?.acronym,
				isActualRoute: false,
				route: `/projects/${communityId}`,
			},
			{
				label: 'Challenge ' + challenge.value.acronym + ' ' + challengeId,
				isActualRoute: false,
				route: `/projects/${communityId}/${challengeId}`,
			},
			{
				label: 'Participants',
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
			label: (community.value as { acronym?: string } | null)?.acronym + ' ' + 'Events',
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
			isActualRoute: false,
			route: '/benchmarking/' + communityId + '/' + challengeId,
		},
		{
			label: 'Participants',
			isActualRoute: true,
		},
	];
});
</script>

<style scoped lang="scss">
.row-metrics {
	padding-bottom: 15px;

	.metrics-item {
		border-radius: 16px;
		padding: 5px 15px;
		margin-bottom: 10px;
		cursor: pointer;

		&.selected {
			background-color: var(--color-primary-100);
		}
	}
}

.chart-image img {
	max-height: 300px;
}

.benchmarking-participant {
	&__title {
		font-size: 32px;
		font-weight: 500;
		line-height: 1.5rem;
		letter-spacing: 0.0073529412em !important;
	}

	&__subtitle {
		font-size: 18px;
		font-weight: 400;
		padding-bottom: 5px;
		color: black;
	}
}

.text {
	color: gray;
	padding-top: 10px;
}

.choosetext {
	font-size: 20px;
	line-height: 32px;
	margin-top: 25px;
}

hr {
	opacity: 0.1;
}
</style>
