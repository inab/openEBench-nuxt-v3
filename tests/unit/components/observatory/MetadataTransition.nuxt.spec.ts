import { mount, flushPromises } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import { describe, expect, it, vi } from 'vitest';
import MetadataEdit from '@/components/Observatory/evaluation/Metadata/MetadataEdit.vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';
import { useResultStore } from '~~/stores/observatory/evaluation/results';
import { useStepperStore } from '~~/stores/observatory/evaluation/index';

function mountEditor() {
	const pinia = createTestingPinia({
		createSpy: vi.fn,
		initialState: { metadata: { toolMetadata: { repository: [] } } },
	});
	const wrapper = mount(MetadataEdit, {
		global: {
			plugins: [pinia],
			stubs: {
				UAccordion: true,
				UButton: { template: '<button v-bind="$attrs"><slot /></button>' },
				UAlert: { props: ['description'], template: '<div>{{ description }}</div>' },
			},
		},
	});
	return {
		wrapper,
		metadata: useMetadataStore(),
		results: useResultStore(),
		stepper: useStepperStore(),
	};
}

describe('metadata evaluation transition', () => {
	it('waits for the evaluation and both exports before showing results', async () => {
		const { wrapper, metadata, results, stepper } = mountEditor();
		let resolveExport!: () => void;
		vi.mocked(metadata.transformToJSONLD).mockReturnValue(
			new Promise<void>((resolve) => {
				resolveExport = resolve;
			})
		);
		await wrapper.findAll('button').at(-1)!.trigger('click');
		expect(wrapper.text()).toContain('Preparing results');
		expect(stepper.completeStep).not.toHaveBeenCalled();
		resolveExport();
		await flushPromises();
		expect(results.evaluateToolByMetadata).toHaveBeenCalledOnce();
		expect(stepper.completeStep).toHaveBeenCalledWith(2);
	});

	it('reports failure and stays on metadata when an API request fails', async () => {
		const { wrapper, results, stepper } = mountEditor();
		vi.mocked(results.evaluateToolByMetadata).mockRejectedValue(new Error('request failed'));
		await wrapper.findAll('button').at(-1)!.trigger('click');
		await flushPromises();
		expect(wrapper.text()).toContain('Results could not be prepared');
		expect(stepper.completeStep).not.toHaveBeenCalled();
		expect(wrapper.text()).toContain('Continue');
	});

	it('scrolls to the newly opened panel, but not when closing it', async () => {
		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
			callback(0);
			return 1;
		});
		const wrapper = mount(MetadataEdit, {
			global: {
				plugins: [
					createTestingPinia({
						createSpy: vi.fn,
						initialState: { metadata: { toolMetadata: { repository: [] } } },
					}),
				],
				stubs: {
					UAccordion: {
						name: 'UAccordion',
						props: ['modelValue', 'items'],
						template:
							'<div><div v-for="(_, i) in items" :key="i" class="metadata-panel" :data-state="modelValue === String(i) ? \'open\' : \'closed\'"></div></div>',
					},
					UButton: true,
					UAlert: true,
				},
			},
		});
		const scroll = vi.fn();
		const panel = wrapper.findAll('.metadata-panel')[6]!.element as HTMLElement;
		panel.scrollIntoView = scroll;
		wrapper.findComponent({ name: 'UAccordion' }).vm.$emit('update:modelValue', '6');
		await flushPromises();
		expect(scroll).toHaveBeenCalledOnce();
		expect(scroll).toHaveBeenCalledWith(expect.objectContaining({ block: 'start' }));
		wrapper.findComponent({ name: 'UAccordion' }).vm.$emit('update:modelValue', undefined);
		await flushPromises();
		expect(scroll).toHaveBeenCalledOnce();
		wrapper.unmount();
		vi.unstubAllGlobals();
	});
});
