import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import LoaderChartWidgets from '@/components/Widgets/LoaderChartWidgets.vue';

vi.mock('@inb/oeb-widgets-graphs', () => ({}));

const WidgetStub = defineComponent({
	name: 'WidgetElement',
	props: ['data', 'type'],
	template: '<div />',
});

describe('radar chart dates', () => {
	it.each([
		[{ modification: '2025-04-09T02:00:00+02:00' }, '2025-04-09T02:00:00+02:00'],
		['2025-04-10', '2025-04-10'],
		[null, null],
		[{ modification: 'not-a-date' }, 'not-a-date'],
	])('passes %s as the modification date', async (dates, expected) => {
		const wrapper = mount(LoaderChartWidgets, {
			props: {
				data: {
					key: 'participant',
					label: 'Tool',
					inline_data: {
						challenge_participants: [{ label: 'metric', value: 1 }],
						visualization: { type: 'radar-plot', dates },
					},
				},
				metrics: [],
			},
			global: { stubs: { 'widget-element': WidgetStub } },
		});
		await flushPromises();
		const data = JSON.parse(wrapper.getComponent(WidgetStub).props('data'));
		expect(data.visualization.dates.modification).toBe(expected);
		expect(data.challenge_participants[0]).toMatchObject({ label: 'Tool', metric_id: 'metric' });
		wrapper.unmount();
	});
});
