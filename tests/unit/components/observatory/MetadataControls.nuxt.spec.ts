import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import { describe, expect, it, vi } from 'vitest';
import MetaFieldLicense from '@/components/Observatory/evaluation/Metadata/MetaFieldLicense.vue';
import MetaFieldPublication from '@/components/Observatory/evaluation/Metadata/MetaFieldPublication.vue';
import MetaRegistriesCombo from '@/components/Observatory/evaluation/Metadata/MetaRegistriesCombo.vue';
import MetaFieldSimpleField from '@/components/Observatory/evaluation/Metadata/MetaFieldSimpleField.vue';
import URLForm from '@/components/Observatory/evaluation/Metadata/URLForm.vue';
import CategoryAndTextFieldFormat from '@/components/Observatory/evaluation/Metadata/CategoryAndTextFieldFormat.vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

const stubs = {
	HeaderAvatar: true,
	UIcon: true,
	UButton: { template: '<button v-bind="$attrs"><slot /></button>' },
};

describe('metadata controls', () => {
	it('adds correctly shaped license and publication entries', async () => {
		const pinia = createTestingPinia({ createSpy: vi.fn });
		const license = mount(MetaFieldLicense, {
			props: { title: 'License', field: 'license', value: [], increasable: true },
			global: { plugins: [pinia], stubs },
		});
		const publication = mount(MetaFieldPublication, {
			props: { title: 'Publication', field: 'publication', value: [], nCols: 'col-12' },
			global: { plugins: [pinia], stubs },
		});
		await license.get('button').trigger('click');
		await publication.get('button').trigger('click');
		const store = useMetadataStore();
		expect(store.addEntry).toHaveBeenCalledWith({
			field: 'license',
			value: { name: '', url: '' },
		});
		expect(store.addEntry).toHaveBeenCalledWith({
			field: 'publication',
			value: { title: '', year: '', doi: '', pmid: '', pmcid: '' },
		});
	});

	it('stores registry selections', async () => {
		const pinia = createTestingPinia({ createSpy: vi.fn });
		const wrapper = mount(MetaRegistriesCombo, {
			props: { title: 'Registries', field: 'registries', selected: [], registries: ['PyPI'] },
			global: {
				plugins: [pinia],
				stubs: {
					...stubs,
					USelectMenu: {
						template:
							"<button @click=\"$emit('update:modelValue', ['PyPI'])\">Select registries</button>",
					},
				},
			},
		});
		await wrapper.get('button').trigger('click');
		expect(useMetadataStore().updateSelectorEntry).toHaveBeenCalledWith({
			field: 'registries',
			value: ['PyPI'],
		});
	});

	it('keeps long lists accessible and indicates that they scroll', () => {
		const wrapper = mount(MetaFieldSimpleField, {
			props: {
				title: 'Dependencies',
				field: 'dependencies',
				nCols: 'col-6',
				valueType: '',
				value: Array.from({ length: 9 }, (_, id) => ({ id, term: `dependency ${id}` })),
			},
			global: {
				plugins: [createTestingPinia({ createSpy: vi.fn })],
				stubs: { ...stubs, FormField: { template: '<div>entry</div>' } },
			},
		});
		expect(wrapper.text()).toContain('9 entries. Scroll to see all.');
		expect(wrapper.get('[role="region"]').attributes('aria-label')).toBe('Dependencies entries');
		expect(wrapper.get('[role="region"]').attributes('tabindex')).toBe('0');
	});

	it('propagates invalid and cleared URL edits instead of retaining a previous value', async () => {
		const wrapper = mount(URLForm, {
			props: { value: 'https://example.org', label: 'URL', field: 'repository', index: 0, id: 4 },
			global: {
				stubs: {
					...stubs,
					UInput: {
						props: ['modelValue'],
						template:
							'<input :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)">',
					},
				},
			},
		});
		await wrapper.get('input').setValue('invalid');
		await wrapper.get('input').setValue('');
		expect(wrapper.emitted('update')?.map(([payload]) => payload)).toEqual([
			{ index: 0, value: { id: 4, term: 'invalid' } },
			{ index: 0, value: { id: 4, term: '' } },
		]);
	});

	it('keeps a format entry ID stable when updating its URL after another entry is removed', async () => {
		const pinia = createTestingPinia({ createSpy: vi.fn });
		const wrapper = mount(CategoryAndTextFieldFormat, {
			props: {
				id: 9,
				index: 0,
				field: 'input',
				item: { vocabulary: 'EDAM', term: '', uri: '' },
				acceptedVocabularies: ['EDAM'],
			},
			global: {
				plugins: [pinia],
				stubs: {
					...stubs,
					USelectMenu: true,
					UInput: {
						props: ['modelValue'],
						template:
							'<input :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)">',
					},
				},
			},
		});
		await wrapper.vm.$nextTick();
		expect(wrapper.text()).not.toContain('Invalid URL');
		await wrapper.get('input').setValue('invalid');
		expect(wrapper.text()).toContain('Invalid URL');
		await wrapper.get('input').setValue('https://example.org');
		expect(wrapper.text()).not.toContain('Invalid URL');
		expect(useMetadataStore().changeEntry).toHaveBeenLastCalledWith({
			field: 'input',
			index: 0,
			value: { id: 9, term: { vocabulary: 'EDAM', term: '', uri: 'https://example.org' } },
		});
	});
});
