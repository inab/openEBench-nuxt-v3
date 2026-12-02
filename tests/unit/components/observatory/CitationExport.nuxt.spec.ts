import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import { describe, expect, it, vi } from 'vitest';
import ViewCitation from '@/components/Observatory/evaluation/Export/ViewCitation.vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

describe('citation editor', () => {
	it('stores YAML text after validation and displays invalid YAML errors', async () => {
		const pinia = createTestingPinia({ createSpy: vi.fn, stubActions: false });
		const wrapper = mount(ViewCitation, {
			attachTo: document.body,
			props: { citation: 'cff-version: 1.2.0\n' },
			global: {
				plugins: [pinia],
				stubs: {
					UAlert: { template: '<div><slot name="description" /></div>' },
					USeparator: true,
					UButton: { template: '<button><slot /></button>' },
					UTextarea: {
						props: ['modelValue'],
						template:
							'<textarea :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />',
					},
				},
			},
		});
		await wrapper.find('button').trigger('click');
		const textarea = document.body.querySelector('textarea')!;
		textarea.value = 'authors: [';
		textarea.dispatchEvent(new Event('input'));
		await wrapper.vm.$nextTick();
		const buttons = [...document.body.querySelectorAll('button')];
		buttons.find((button) => button.textContent?.includes('Save and Close'))!.click();
		await wrapper.vm.$nextTick();
		expect(document.body.textContent).toContain('Invalid YAML:');

		textarea.value = 'cff-version: 1.2.0\ntitle: My tool\n';
		textarea.dispatchEvent(new Event('input'));
		await wrapper.vm.$nextTick();
		buttons.find((button) => button.textContent?.includes('Save and Close'))!.click();
		expect(useMetadataStore().toolMetadataCFF).toBe('cff-version: 1.2.0\ntitle: My tool\n');
		wrapper.unmount();
	});
});
