import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import { describe, expect, it, vi } from 'vitest';
import MetaFieldLicense from '@/components/Observatory/evaluation/Metadata/MetaFieldLicense.vue';
import MetaFieldPublication from '@/components/Observatory/evaluation/Metadata/MetaFieldPublication.vue';
import MetaRegistriesCombo from '@/components/Observatory/evaluation/Metadata/MetaRegistriesCombo.vue';
import MetaFieldSimpleField from '@/components/Observatory/evaluation/Metadata/MetaFieldSimpleField.vue';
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
});
