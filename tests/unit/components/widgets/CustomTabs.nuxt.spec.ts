import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import CustomTabs from '@/components/Widgets/CustomTabs.vue';

describe('chart tabs', () => {
	it('initializes charts only when selected and resizes when revisiting them', async () => {
		const resize = vi.fn();
		window.addEventListener('resize', resize);
		const wrapper = mount(CustomTabs, {
			props: {
				data: [
					{ key: 'first', label: 'First', name: 'First' },
					{ key: 'second', label: 'Second', name: 'Second' },
				],
				metrics: [],
			},
			global: { stubs: { LoaderChartWidgets: true } },
		});

		expect(wrapper.findAll('loader-chart-widgets-stub')).toHaveLength(1);
		await wrapper.findAll('.custom-tabs-button')[1]!.trigger('click');
		expect(wrapper.findAll('loader-chart-widgets-stub')).toHaveLength(2);
		expect(wrapper.emitted('change')?.[0]?.[0]).toMatchObject({ key: 'second' });
		expect(resize).toHaveBeenCalled();

		await wrapper.findAll('.custom-tabs-button')[0]!.trigger('click');
		expect(wrapper.findAll('loader-chart-widgets-stub')).toHaveLength(2);
		expect(resize).toHaveBeenCalledTimes(2);
		wrapper.unmount();
		window.removeEventListener('resize', resize);
	});
});
