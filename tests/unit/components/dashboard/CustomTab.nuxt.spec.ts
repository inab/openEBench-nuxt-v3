import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CustomTab from '@/components/Common/CustomTab.vue';

describe('dashboard tabs', () => {
	it('selects and emits the original index when tab indices are not consecutive', async () => {
		const wrapper = mount(CustomTab, {
			props: {
				items: [
					{ index: 0, label: 'Data', icon: 'i-heroicons-document' },
					{ index: 2, label: 'Summary', icon: 'i-heroicons-document' },
					{ index: 3, label: 'Terms', icon: 'i-heroicons-document' },
				],
				selected: '2',
			},
		});

		const tabs = wrapper.findAll('[role="tab"]');
		expect(tabs[1]!.attributes('aria-selected')).toBe('true');
		await tabs[2]!.trigger('mousedown', { button: 0 });
		expect(wrapper.emitted('change-selected')?.[0]).toEqual([3]);

		await wrapper.setProps({ selected: 3 });
		expect(tabs[2]!.attributes('aria-selected')).toBe('true');
		wrapper.unmount();
	});
});
