<template>
	<div class="community-event-challenges">
		<div v-if="commmunityPrivileges.create" class="w-100 flex justify-content-end gap-3 py-3">
			<NuxtLink
				:to="`/dashboard/projects_communities/${communityId}/events/${eventId}/add`"
				class="btn custom-btn btn-primary header-button"
				title="Create New Event"
			>
				Create New Challenge
			</NuxtLink>
		</div>
		<TableLoading v-if="isLoadingChallenges" label="challenges" />
		<UTable
			v-else
			:columns="columns"
			:loading="isLoadingChallenges"
			:data="filteredRows"
			:ui="{
				tr: 'hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer',
				th: 'text-left rtl:text-right px-2.5 py-2.5 text-gray-900 dark:text-white font-semibold text-sm',
				td: 'px-3 py-3 text-sm',
			}"
		>
			<template #empty>
				<div class="py-6 text-center text-sm text-gray-500">
					No challenges found for this event.
				</div>
			</template>
			<template #dates-cell="{ row }">
				<div>
					<div class="w-100">
						<div class="w-100">
							Challenge start:
							{{ formatClientDate(row.original.dates?.challenge_start) }}
						</div>
						<div v-if="row.original.dates?.challenge_stop" class="w-100">
							Challenge end: {{ formatClientDate(row.original.dates?.challenge_stop) }}
						</div>
					</div>
				</div>
			</template>
			<template #actions-cell="{ row }">
				<div class="action-btn-group">
					<button class="btn-custom-badget text-sm">
						<NuxtLink
							:to="`/benchmarking/${communityId}/${row.original._id}`"
							title="Visit challenge"
							class="text-sm"
						>
							<font-awesome-icon :icon="['far', 'eye']" />
							Visit
						</NuxtLink>
					</button>
					<div v-if="row.original.privileges === 'Owner' || commmunityPrivileges.update">
						<button title="Edit challenge" class="btn-custom-badget text-sm">
							<NuxtLink :to="getCommunityChallengeEditLink(row.original)">
								<font-awesome-icon :icon="['fas', 'pencil']" />
								Edit
							</NuxtLink>
						</button>
					</div>
					<div v-else-if="row.original.privileges === 'Manager' || commmunityPrivileges.update">
						<button title="Edit challenge" class="btn-custom-badget text-sm">
							<NuxtLink :to="getCommunityChallengeEditLink(row.original)">
								<font-awesome-icon :icon="['fas', 'pencil']" />
								Edit
							</NuxtLink>
						</button>
					</div>
					<div v-if="row.original.privileges === 'Owner' || commmunityPrivileges.update">
						<button title="Participate" class="btn-custom-badget text-sm">
							<NuxtLink :to="getCommunityChallengeParticipant(row.original)" class="btn-xxl">
								<font-awesome-icon :icon="['fas', 'handshake-angle']" />
								Participate
							</NuxtLink>
						</button>
					</div>
				</div>
			</template>
			<template #view-cell="{ row }">
				<button class="btn-custom-badget text-sm">
					<NuxtLink
						:to="`/benchmarking/${communityId}?event=${row.original._id}`"
						title="View community events"
						class="text-sm"
					>
						Live
					</NuxtLink>
				</button>
			</template>
		</UTable>
		<div v-if="!isLoadingChallenges" class="flex flex-wrap justify-between items-center pt-2">
			<div>
				<span class="text-sm leading-5">
					Showing
					<span class="font-medium">{{ pageFrom }}</span>
					to
					<span class="font-medium">{{ pageTo }}</span>
					of
					<span class="font-medium">{{ _total }}</span>
					results
				</span>
			</div>
			<AppPagination v-model:page="page" :items-per-page="pageCount" :total="_total" />
		</div>
	</div>
</template>

<script setup lang="ts">
import AppPagination from '@/components/Common/AppPagination.vue';
import { computed, ref } from 'vue';
import type { CommunityPrivilegeActions } from '~~/types/communities';
import type { Challenge } from '~~/types/challenge';
import TableLoading from '../TableLoading.vue';

const lang = import.meta.client ? window.navigator.language : 'en';

const props = defineProps<{
	challenges?: Array<Challenge>;
	isLoadingChallenges: boolean;
	commmunityPrivileges: CommunityPrivilegeActions;
	eventId: string;
	communityId: string;
}>();

const columns = [
	{ id: '_id', accessorKey: '_id', header: 'ID' },
	{ id: 'acronym', accessorKey: 'acronym', header: 'Acronym' },
	{ id: 'name', accessorKey: 'name', header: 'Name' },
	{ id: 'dates', accessorKey: 'dates', header: 'Dates' },
	{
		id: 'challenge_contact',
		accessorKey: 'challenge_contact',
		header: 'Contacts',
	},
	{ id: 'actions', header: 'ACTIONS' },
];

const page = ref<number>(1);
const pageCount = ref<number>(10);
const search = ref<string>('');
const pageFrom = computed(() =>
	_total.value ? (Number(page.value) - 1) * Number(pageCount.value) + 1 : 0
);
const pageTo = computed(() => Math.min(Number(page.value) * Number(pageCount.value), _total.value));

const filteredData = computed(() => {
	if (!props.challenges) return [];
	if (!search.value) return props.challenges;

	return props.challenges.filter((challenge) =>
		Object.values(challenge).some((value) =>
			String(value).toLowerCase().includes(search.value.toLowerCase())
		)
	);
});

const _total = computed(() => filteredData.value.length);
const filteredRows = computed(() =>
	filteredData.value.slice(
		(Number(page.value) - 1) * Number(pageCount.value),
		Number(page.value) * Number(pageCount.value)
	)
);

function formatClientDate(date?: string) {
	const formattedDate = new Date(date ?? NaN);
	if (Number.isNaN(formattedDate.getTime())) return 'Not available';
	return formattedDate.toLocaleDateString(lang, {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
	});
}

const getCommunityChallengeEditLink = (row: Challenge) => {
	return `/dashboard/projects_communities/${props.communityId}/events/${props.eventId}/challenges/${row._id}`;
};

const getCommunityChallengeParticipant = (row: Challenge) => {
	return `/dashboard/projects_communities/${props.communityId}/events/${props.eventId}/challenges/${row._id}/participant`;
};
</script>

<style scoped lang="scss">
.btn-event {
	padding: 5px;
	font-size: 16px;
	a {
		color: var(--color-gray-400);
	}
}

.action-btn-group {
	display: flex;
	gap: 10px;
}
.header-button {
	padding: 5px 10px;
	font-size: 14px;
	text-decoration: none;
	margin-bottom: 5px;
}
.btn-custom-badget a {
	width: 100%;
	height: 100%;
	display: block;
}
.btn-custom-badget a.btn-xxl {
	min-width: 80px;
}
</style>
