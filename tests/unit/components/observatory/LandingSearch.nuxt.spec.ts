// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import LandingSearcher from '@/components/Landing/LandingSearcher.vue';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('#app/composables/router', () => ({ useRouter: () => ({ push }) }));

describe('landing search', () => {
	it('submits a trimmed query to the tools search page', async () => {
		const wrapper = mount(LandingSearcher, {
			global: {
				stubs: {
					UInput: {
						props: ['modelValue'],
						emits: ['update:modelValue'],
						template:
							'<div><slot name="leading" /><input :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" /><slot name="trailing" /></div>',
					},
					UButton: { template: '<button><slot /></button>' },
				},
			},
		});
		await wrapper.get('input').setValue('  cell barcode  ');
		await wrapper.get('form').trigger('submit');
		expect(push).toHaveBeenCalledWith({ path: '/tool/search', query: { q: 'cell barcode' } });

		push.mockClear();
		await wrapper.get('input').setValue('   ');
		await wrapper.get('form').trigger('submit');
		expect(push).not.toHaveBeenCalled();
	});
});
