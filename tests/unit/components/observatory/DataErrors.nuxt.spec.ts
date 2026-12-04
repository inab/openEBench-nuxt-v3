// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import Data from '@/components/Observatory/data/Data.vue';
import { useData } from '~~/stores/observatory/data';

describe('Observatory data failures', () => {
	it('shows individual failures without hiding available charts, then offers support when all fail', async () => {
		const pinia = createPinia();
		setActivePinia(pinia);
		const store = useData();
		for (const action of [
			'getCountsPerSource',
			'getTotalCount',
			'getFeatures',
			'getCoverageSources',
			'getCompleteness',
			'getTypes',
		] as const) {
			vi.spyOn(store, action).mockResolvedValue();
		}
		store.unLoaded = {
			countsPerSource: false,
			totalCount: false,
			features: false,
			coverageSources: false,
			completeness: false,
			types: false,
		};
		store.errors.features = true;
		const wrapper = mount(Data, {
			attachTo: document.body,
			global: {
				plugins: [pinia],
				stubs: {
					ObservatoryFailure: { template: '<div>Contact support</div>' },
					SupportContact: { template: '<div>Plot support</div>' },
					UButton: {
						emits: ['click'],
						template: '<button @click="$emit(\'click\')"><slot /></button>',
					},
					UIcon: true,
					collectionSelector: true,
					MainCards: true,
					PlotOverview: { template: '<div>Features chart</div>' },
					PlotSources: { template: '<div>Coverage chart</div>' },
					CompletenessPlot: true,
					PlotTypes: true,
				},
			},
		});
		expect(wrapper.text()).toContain('The chart data in this section could not be loaded.');
		expect(wrapper.text()).toContain('Plot support');
		expect(wrapper.text()).toContain('Coverage chart');
		expect(wrapper.text()).not.toContain('Features chart');
		expect(wrapper.text()).not.toContain('Contact support');
		await wrapper.get('button').trigger('click');
		expect(store.getFeatures).toHaveBeenCalledTimes(2);

		for (const key of Object.keys(store.unLoaded)) store.errors[key] = true;
		await nextTick();
		expect(wrapper.text()).toContain('Contact support');
		expect(wrapper.get('.content').isVisible()).toBe(false);
		store.errors.coverageSources = false;
		await nextTick();
		expect(wrapper.findComponent({ name: 'ObservatoryFailure' }).exists()).toBe(false);
		expect(wrapper.get('.content').isVisible()).toBe(true);
		wrapper.unmount();
	});
});
