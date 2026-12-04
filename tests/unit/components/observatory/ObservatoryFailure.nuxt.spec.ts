// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { describe, expect, it, vi } from 'vitest';
import ObservatoryFailure from '@/components/Observatory/ObservatoryFailure.vue';

describe('Observatory outage card', () => {
	it('shows the shared error card with retry and support actions', async () => {
		const router = createRouter({ history: createMemoryHistory(), routes: [] });
		const go = vi.spyOn(router, 'go').mockImplementation(() => {});
		const wrapper = mount(ObservatoryFailure, {
			global: {
				plugins: [router],
				stubs: { UButton: { template: '<button><slot /></button>' }, UIcon: true },
			},
		});

		expect(wrapper.get('h2').text()).toBe('Whoops!');
		expect(wrapper.get('[role="alert"]').text()).toContain('Observatory data could not be loaded');
		expect(wrapper.text()).toContain('Contact support');
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Contact support')!
			.trigger('click');
		expect((wrapper.get('input[id$="-subject"]').element as HTMLInputElement).value).toBe(
			'OpenEBench Observatory data loading issue'
		);
		await wrapper.get('input[id$="-name"]').setValue('Alice');
		await wrapper.get('input[id$="-affiliation"]').setValue('BSC');
		await wrapper.get('textarea').setValue('Cannot load Observatory');
		expect(new URL(wrapper.get('a').attributes('href')).searchParams.get('subject')).toBe(
			'OpenEBench Observatory data loading issue'
		);
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Try again')!
			.trigger('click');
		expect(go).toHaveBeenCalledWith(0);
		wrapper.unmount();
	});
});
