// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LandingSearcher from '@/components/Landing/LandingSearcher.vue';

const { push, observatory } = vi.hoisted(() => ({ push: vi.fn(), observatory: vi.fn() }));
vi.mock('#app/composables/router', () => ({ useRouter: () => ({ push }) }));
vi.mock('#app', () => ({ useNuxtApp: () => ({ $observatory: observatory }) }));

describe('landing search', () => {
	beforeEach(() => {
		push.mockReset();
		observatory.mockReset();
	});

	it('submits a trimmed query to the tools search page', async () => {
		observatory.mockResolvedValue({ tools: [{}], total_tools: 1 });
		const wrapper = mount(LandingSearcher, {
			global: {
				stubs: {
					UInput: {
						props: ['modelValue', 'disabled'],
						emits: ['update:modelValue'],
						template:
							'<div><slot name="leading" /><input :disabled="disabled" :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" /><slot name="trailing" /></div>',
					},
					UButton: { template: '<button><slot /></button>' },
				},
			},
		});
		await flushPromises();
		await wrapper.get('input').setValue('  cell barcode  ');
		await wrapper.get('form').trigger('submit');
		expect(push).toHaveBeenCalledWith({ path: '/tool/search', query: { q: 'cell barcode' } });

		push.mockClear();
		await wrapper.get('input').setValue('   ');
		await wrapper.get('form').trigger('submit');
		expect(push).not.toHaveBeenCalled();
	});

	it('disables search while loading, when empty, and after failure; retry restores it', async () => {
		let resolveRequest!: (result: { tools: unknown[]; total_tools: number }) => void;
		observatory.mockReturnValueOnce(
			new Promise((resolve) => {
				resolveRequest = resolve;
			})
		);
		const wrapper = mount(LandingSearcher, {
			global: {
				stubs: {
					UInput: {
						props: ['modelValue', 'disabled'],
						emits: ['update:modelValue'],
						template:
							'<div><input :disabled="disabled" :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" /><slot name="leading" /><slot name="trailing" /></div>',
					},
					UButton: { template: '<button><slot /></button>' },
				},
			},
		});
		expect((wrapper.get('input').element as HTMLInputElement).disabled).toBe(true);
		resolveRequest({ tools: [], total_tools: 0 });
		await flushPromises();
		expect(wrapper.text()).toContain('No tools are currently available');
		await wrapper.get('form').trigger('submit');
		expect(push).not.toHaveBeenCalled();
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		observatory.mockRejectedValueOnce(new Error('offline'));
		await wrapper.vm.checkAvailability();
		expect(wrapper.text()).toContain('Tool search is unavailable');
		expect((wrapper.get('input').element as HTMLInputElement).disabled).toBe(true);
		observatory.mockResolvedValueOnce({ tools: [{}], total_tools: 1 });
		await wrapper.get('.search-status button').trigger('click');
		await flushPromises();
		expect((wrapper.get('input').element as HTMLInputElement).disabled).toBe(false);
		error.mockRestore();
		wrapper.unmount();
	});
});
