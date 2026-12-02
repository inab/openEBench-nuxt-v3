import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ChallengeMetrics from '@/components/Dashboard/entries/events/challenges/ChallengeMetrics.vue';

describe('challenge metrics', () => {
	it('shows every metric category and repeated categories', () => {
		const wrapper = mount(ChallengeMetrics, {
			props: {
				metricData: [
					{ category: 'assessment', description: 'Assessment', metrics: [{ metrics_id: 'M1' }] },
					{ category: 'aggregation', description: 'First', metrics: [{ metrics_id: 'M2' }] },
					{ category: 'aggregation', description: 'Second', metrics: [{ metrics_id: 'M3' }] },
				],
				isLoadingData: false,
				addMetricPath: '/challenge/C1/metrics/add',
			},
			global: {
				stubs: {
					UCard: { template: '<div><slot name="header" /><slot /></div>' },
					ChallengeMetric: { props: ['metric'], template: '<div>{{ metric.metrics_id }}</div>' },
					NuxtLink: { template: '<a><slot /></a>' },
				},
			},
		});
		expect(wrapper.text()).toContain('Metric Type: assessment');
		expect(wrapper.text()).toContain('M1');
		expect(wrapper.text()).toContain('M2');
		expect(wrapper.text()).toContain('M3');
	});

	it('explains when a challenge has no metrics', () => {
		const wrapper = mount(ChallengeMetrics, {
			props: { metricData: [], isLoadingData: false, addMetricPath: '/challenge/C1/metrics/add' },
			global: { stubs: { NuxtLink: true } },
		});
		expect(wrapper.text()).toContain('No metrics have been added to this challenge.');
	});
});
