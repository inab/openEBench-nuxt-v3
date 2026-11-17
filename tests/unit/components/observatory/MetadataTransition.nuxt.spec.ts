import { mount, flushPromises } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import { describe, expect, it, vi } from 'vitest';
import MetadataEdit from '@/components/Observatory/evaluation/Metadata/MetadataEdit.vue';
import MetadataEntry from '@/components/Observatory/evaluation/Metadata/MetadataEntry.vue';
import {
	entryValidationKey,
	isEmptyEntry,
} from '@/components/Observatory/evaluation/Metadata/metadataEntryValidation';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';
import { useResultStore } from '~~/stores/observatory/evaluation/results';
import { useStepperStore } from '~~/stores/observatory/evaluation/index';

function mountEditor(runEntryActions = false) {
	const pinia = createTestingPinia({
		createSpy: vi.fn,
		stubActions: runEntryActions
			? [
					'fetchVocabulariesItems',
					'fetchSPDXLicenses',
					'submitVersionControl',
					'transformToJSONLD',
					'transformToCFF',
					'evaluateToolByMetadata',
					'completeStep',
				]
			: true,
		initialState: {
			metadata: { toolMetadata: { repository: [], license: [], authors: [], topics: [] } },
		},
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

	it('blocks empty added entries and allows continuing after correction', async () => {
		const { wrapper, metadata, results, stepper } = mountEditor(true);
		metadata.addEntry({ field: 'repository', value: '  ' });
		await wrapper.findAll('button').at(-1)!.trigger('click');
		expect(wrapper.text()).toContain('Complete or correct the highlighted entries');
		expect(results.evaluateToolByMetadata).not.toHaveBeenCalled();
		expect(wrapper.findComponent({ name: 'UAccordion' }).attributes('modelvalue')).toBe('5');

		metadata.changeEntry({
			field: 'repository',
			index: 0,
			value: { id: 0, term: 'https://example.org' },
		});
		await flushPromises();
		expect(wrapper.text()).not.toContain('Complete or correct the highlighted entries');
		await wrapper.findAll('button').at(-1)!.trigger('click');
		await flushPromises();
		expect(stepper.completeStep).toHaveBeenCalledWith(2);
	});

	it('ignores default composite fields, accepts optional values, and clears errors on removal', async () => {
		const { wrapper, metadata, results } = mountEditor(true);
		metadata.addEntry({ field: 'authors', value: { type: 'person', name: '', email: '' } });
		metadata.addEntry({ field: 'topics', value: { vocabulary: 'EDAM', term: '', uri: '' } });
		await wrapper.findAll('button').at(-1)!.trigger('click');
		expect(results.evaluateToolByMetadata).not.toHaveBeenCalled();
		metadata.changeEntry({
			field: 'authors',
			index: 0,
			value: { id: 0, term: { type: 'person', name: 'Ada', email: '' } },
		});
		metadata.removeEntry({ field: 'topics', index: 0 });
		await flushPromises();
		expect(wrapper.text()).not.toContain('Complete or correct the highlighted entries');
		await wrapper.findAll('button').at(-1)!.trigger('click');
		await flushPromises();
		expect(results.evaluateToolByMetadata).toHaveBeenCalledOnce();
	});

	it('blocks an edited invalid URL and recognizes when a previously filled entry is cleared', async () => {
		const { wrapper, metadata, results } = mountEditor(true);
		metadata.addEntry({ field: 'repository', value: '' });
		metadata.changeEntry({
			field: 'repository',
			index: 0,
			value: { id: 0, term: 'not a URL' },
		});
		await wrapper.findAll('button').at(-1)!.trigger('click');
		expect(results.evaluateToolByMetadata).not.toHaveBeenCalled();
		metadata.changeEntry({
			field: 'repository',
			index: 0,
			value: { id: 0, term: '' },
		});
		await wrapper.findAll('button').at(-1)!.trigger('click');
		expect(results.evaluateToolByMetadata).not.toHaveBeenCalled();
		metadata.removeEntry({ field: 'repository', index: 0 });
		await wrapper.findAll('button').at(-1)!.trigger('click');
		await flushPromises();
		expect(results.evaluateToolByMetadata).toHaveBeenCalledOnce();
	});

	it('shows an accessible entry error that disappears when corrected', async () => {
		const wrapper = mount(MetadataEntry, {
			props: { field: 'license', id: 2, value: { name: '', url: '' } },
			slots: { default: '<input aria-label="License">' },
			global: {
				provide: {
					[entryValidationKey as symbol]: (field: string, _id: number, value: unknown) =>
						isEmptyEntry(field, value) ? 'Enter a value or remove this empty entry.' : undefined,
				},
			},
		});
		const group = wrapper.get('[role="group"]');
		expect(group.classes()).toContain('metadata-entry-invalid');
		expect(group.attributes('aria-describedby')).toBe(
			wrapper.get('[role="alert"]').attributes('id')
		);
		await wrapper.setProps({ value: { name: 'MIT', url: '' } });
		expect(wrapper.find('[role="alert"]').exists()).toBe(false);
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

	it('waits for the closing panel before scrolling to the next panel', async () => {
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
						props: ['modelValue'],
						template: `<div>
							<div class="metadata-panel" data-state="closed"><div data-slot="content" data-state="closed"></div></div>
							<div class="metadata-panel" :data-state="modelValue === '7' ? 'open' : 'closed'"></div>
						</div>`,
					},
					UButton: true,
					UAlert: true,
				},
			},
		});
		const scroll = vi.fn();
		(wrapper.findAll('.metadata-panel')[1]!.element as HTMLElement).scrollIntoView = scroll;
		wrapper.findComponent({ name: 'UAccordion' }).vm.$emit('update:modelValue', '7');
		await wrapper.vm.$nextTick();
		await wrapper.vm.$nextTick();
		expect(scroll).not.toHaveBeenCalled();
		wrapper.get('[data-slot="content"]').element.dispatchEvent(new Event('after-leave'));
		await flushPromises();
		expect(scroll).toHaveBeenCalledOnce();
		wrapper.unmount();
		vi.unstubAllGlobals();
	});
});
