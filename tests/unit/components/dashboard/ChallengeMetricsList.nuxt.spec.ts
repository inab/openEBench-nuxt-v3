import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ChallengeMetricsList from '@/components/Dashboard/entries/events/challenges/metrics/ChallengeMetricsList.vue';

describe('current challenge metric list', () => {
	it('does not silently hide metrics after the first five', () => {
		const wrapper = mount(ChallengeMetricsList, {
			props: {
				metricsList: [
					{
						category: 'assessment',
						description: '',
						metrics: Array.from({ length: 7 }, (_, index) => ({ metrics_id: `M${index}` })),
					},
				],
				loadingMetrics: false,
			},
			global: {
				stubs: {
					UTable: { props: ['data'], template: '<div>{{ data.length }}</div>' },
				},
			},
		});
		expect(wrapper.text()).toContain('7');
	});
});
