import { mount, flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import VersioningPlot from '@/components/Observatory/trends/versioning/VersioningPlot.vue';

vi.mock('plotly.js-dist', () => ({
	default: {
		newPlot: vi.fn().mockResolvedValue(undefined),
		react: vi.fn().mockResolvedValue(undefined),
		relayout: vi.fn().mockResolvedValue(undefined),
	},
}));

describe('versioning plot', () => {
	it('reserves the chart height when mounted and when its height changes', async () => {
		const wrapper = mount(VersioningPlot, {
			props: { labels: ['Semantic'], values: [1] },
		});
		await flushPromises();
		expect(wrapper.element.style.height).toBe('250px');
		await wrapper.setProps({ height: 320 });
		expect(wrapper.element.style.height).toBe('320px');
		await wrapper.setProps({ height: undefined });
		expect(wrapper.element.style.height).toBe('250px');
		wrapper.unmount();
	});
});
