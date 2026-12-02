import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import { describe, expect, it, vi } from 'vitest';
import MetaTextArea from '@/components/Observatory/evaluation/Metadata/MetaTextArea.vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

describe('metadata description editor', () => {
	it('persists edits and exposes the remove action', async () => {
		const pinia = createTestingPinia({ createSpy: vi.fn });
		const wrapper = mount(MetaTextArea, {
			props: {
				title: 'Description',
				field: 'description',
				value: [{ id: 1, term: 'Before' }],
				nCols: 'col-8',
			},
			global: {
				plugins: [pinia],
				stubs: {
					HeaderAvatar: true,
					UTextarea: {
						props: ['modelValue'],
						template:
							'<textarea :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />',
					},
					UButton: { template: '<button v-bind="$attrs"><slot /></button>' },
					UIcon: true,
				},
			},
		});
		const store = useMetadataStore();
		await wrapper.find('textarea').setValue('After');
		expect(store.changeEntry).toHaveBeenCalledWith({
			field: 'description',
			index: 0,
			value: { id: 1, term: 'After' },
		});
		await wrapper.get('[aria-label="Remove description"]').trigger('click');
		expect(store.removeEntry).toHaveBeenCalledWith({ field: 'description', index: 0 });
	});
});
