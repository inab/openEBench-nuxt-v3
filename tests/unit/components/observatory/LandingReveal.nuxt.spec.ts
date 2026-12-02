import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomePage from '@/pages/index.vue';

describe('landing page reveals', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('observes new page elements after navigation and cleans up on unmount', () => {
		const observers: MockObserver[] = [];
		class MockObserver {
			observe = vi.fn();
			unobserve = vi.fn();
			disconnect = vi.fn();
			constructor(
				public callback: (entries: { target: Element; isIntersecting: boolean }[]) => void
			) {
				observers.push(this);
			}
		}
		vi.stubGlobal('IntersectionObserver', MockObserver);
		vi.stubGlobal('matchMedia', () => ({ matches: false }));
		const options = {
			global: {
				stubs: {
					WelcomeSection: true,
					LandingSearcher: true,
					LandingKeyFeatures: { template: '<div><div data-landing-reveal>Image</div></div>' },
					LandingFeatureTease: { template: '<div data-landing-reveal>Features</div>' },
					LandingNumbers: true,
					LandingLogos: true,
				},
			},
		};
		const first = mount(HomePage, options);
		expect(observers[0]?.observe).toHaveBeenCalledTimes(2);
		const target = first.get('[data-landing-reveal]').element;
		expect(target.classList.contains('landing-reveal-pending')).toBe(true);
		observers[0]!.callback([{ target, isIntersecting: true }]);
		expect(target.classList.contains('landing-reveal-pending')).toBe(false);
		first.unmount();
		expect(observers[0]?.disconnect).toHaveBeenCalledOnce();

		const second = mount(HomePage, options);
		expect(observers[1]?.observe).toHaveBeenCalledTimes(2);
		second.unmount();
	});

	it('keeps content visible when reduced motion is requested', () => {
		vi.stubGlobal('matchMedia', () => ({ matches: true }));
		const wrapper = mount(HomePage, {
			global: {
				stubs: {
					WelcomeSection: true,
					LandingSearcher: true,
					LandingKeyFeatures: { template: '<div data-landing-reveal>Image</div>' },
					LandingFeatureTease: true,
					LandingNumbers: true,
					LandingLogos: true,
				},
			},
		});
		expect(wrapper.get('[data-landing-reveal]').classes()).not.toContain('landing-reveal-pending');
		wrapper.unmount();
	});
});
