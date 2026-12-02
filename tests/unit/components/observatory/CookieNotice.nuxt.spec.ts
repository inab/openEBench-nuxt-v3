import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it } from 'vitest';
import CookieNotice from '@/components/Common/CookieNotice.vue';

describe('cookie notice', () => {
	beforeEach(() => localStorage.clear());

	it('persists acknowledgement using the existing site key', async () => {
		const wrapper = mount(CookieNotice, {
			global: {
				stubs: { NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } },
			},
		});
		await wrapper.vm.$nextTick();
		expect(wrapper.text()).toContain('OpenEBench uses 🍪 to ensure you get the best experience');
		expect(wrapper.get('a').attributes('href')).toBe('/cookies-policy');
		await wrapper.find('button').trigger('click');
		expect(localStorage.getItem('cookie:accepted')).toBe('true');
		expect(wrapper.text()).toBe('');
		wrapper.unmount();

		const returning = mount(CookieNotice, { global: { stubs: { NuxtLink: true } } });
		await returning.vm.$nextTick();
		expect(returning.text()).toBe('');
		returning.unmount();
	});
});
