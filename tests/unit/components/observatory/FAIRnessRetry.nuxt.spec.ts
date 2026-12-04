// @vitest-environment jsdom
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import FAIRness from '@/components/Observatory/fairness/FAIRness.vue';
import { useFairness } from '~~/stores/observatory/fairness';

describe('FAIRness chart retry', () => {
	it('retries only the failed score request', async () => {
		const pinia = createPinia();
		setActivePinia(pinia);
		const store = useFairness();
		vi.spyOn(store, 'getFAIRscores').mockResolvedValue();
		vi.spyOn(store, 'getControlFAIRscores').mockResolvedValue();
		const wrapper = mount(FAIRness, {
			global: {
				plugins: [pinia],
				stubs: {
					ObservatoryFailure: true,
					SupportContact: true,
					collectionSelector: true,
					PlotWOptions: true,
					BubbleChart: true,
					UAccordion: true,
					USeparator: true,
					UIcon: true,
					USkeleton: true,
					NuxtLink: true,
					UButton: {
						emits: ['click'],
						template: '<button @click="$emit(\'click\')"><slot /></button>',
					},
				},
			},
		});
		await flushPromises();
		vi.mocked(store.getFAIRscores).mockClear();
		vi.mocked(store.getControlFAIRscores).mockClear();

		store.errors.FAIRscores = true;
		await nextTick();
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Try again')!
			.trigger('click');
		expect(store.getFAIRscores).toHaveBeenCalledTimes(1);
		expect(store.getControlFAIRscores).not.toHaveBeenCalled();

		store.errors.FAIRscores = false;
		store.errors.controlFAIRscores = true;
		await nextTick();
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Try again')!
			.trigger('click');
		expect(store.getFAIRscores).toHaveBeenCalledTimes(1);
		expect(store.getControlFAIRscores).toHaveBeenCalledTimes(1);
		wrapper.unmount();
	});
});
