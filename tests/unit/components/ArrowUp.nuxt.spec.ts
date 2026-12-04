// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ArrowUp from '@/components/Common/ArrowUp.vue';

describe('scroll to top button', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		document.getElementById('site-footer')?.remove();
	});

	it('moves above the footer and stays below the header when space is limited', async () => {
		vi.stubGlobal('scrollY', 400);
		vi.stubGlobal('innerHeight', 800);
		const footer = document.createElement('footer');
		footer.id = 'site-footer';
		document.body.appendChild(footer);
		const bounds = vi.spyOn(footer, 'getBoundingClientRect');
		bounds.mockReturnValue(new DOMRect(0, 700, 800, 300));
		const wrapper = mount(ArrowUp, { global: { stubs: { UIcon: true } } });
		await nextTick();

		expect(wrapper.get('button').attributes('style')).toContain('bottom: 315px');
		bounds.mockReturnValue(new DOMRect(0, 400, 800, 300));
		window.dispatchEvent(new Event('scroll'));
		await nextTick();
		expect(wrapper.get('button').attributes('style')).toContain('bottom: 416px');
		bounds.mockReturnValue(new DOMRect(0, 100, 800, 300));
		window.dispatchEvent(new Event('scroll'));
		await nextTick();
		expect(wrapper.get('button').attributes('style')).toContain('bottom: 672px');
		wrapper.unmount();
	});
});
