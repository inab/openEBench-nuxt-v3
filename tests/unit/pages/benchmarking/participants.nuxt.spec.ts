import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it, vi } from 'vitest';
import Participants from '@/pages/benchmarking/community/challenge/participants.vue';
import CustomTabs from '@/components/Widgets/CustomTabs.vue';

vi.mock('~~/stores/community', () => ({
	useCommunity: () => ({
		communityId: 'community',
		getCommunityData: { acronym: 'Community' },
		getEvents: [],
		getCurrentEvent: null,
	}),
}));

vi.mock('~~/api/challengeAPI', () => ({
	challengeAPI: async () => ({
		data: {
			getChallenges: [
				{
					_id: 'challenge',
					acronym: 'Challenge',
					participant_datasets: [
						{ _id: 'first', orig_id: 'first', _metadata: null },
						{ _id: 'second', orig_id: 'second', _metadata: null },
						{ _id: 'missing', orig_id: 'missing', _metadata: null },
					],
					assessment_datasets: [
						{
							_id: 'first-assessment',
							dates: { modification: '2025-01-01' },
							datalink: { inline_data: { value: 1 } },
							depends_on: { metrics_id: 'metric', rel_dataset_ids: [{ dataset_id: 'first' }] },
							_metadata: { 'level_2:metric_id': 'metric' },
						},
						{
							_id: 'second-assessment',
							dates: { modification: '2025-02-01' },
							datalink: { inline_data: { value: 2 } },
							depends_on: { metrics_id: 'metric', rel_dataset_ids: [{ dataset_id: 'second' }] },
							_metadata: { 'level_2:metric_id': 'metric' },
						},
					],
				},
			],
			getDatasets: [],
			getMetrics: [],
		},
	}),
}));

describe('participant radar data', () => {
	it('uses each participant’s assessment date and leaves missing dates unavailable', async () => {
		const wrapper = await mountSuspended(Participants, {
			route: '/benchmarking/community/challenge/participants',
			global: {
				stubs: { CustomTabs: true, BreadcrumbsBar: true, ChallengeParticipantMetricsTable: true },
			},
		});
		const items = wrapper.getComponent(CustomTabs).props('data');
		expect(items.map((item) => item.inline_data?.visualization?.dates)).toEqual([
			{ modification: '2025-01-01' },
			{ modification: '2025-02-01' },
			null,
		]);
		wrapper.unmount();
	});
});
