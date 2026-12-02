import { flushPromises, mount } from '@vue/test-utils';
import { reactive } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import ObservatorySection from '@/pages/observatory/[section].vue';
import { activeTabIndex } from '@/components/Common/state.js';

const route = reactive({
	params: { section: 'Overview' },
	path: '/observatory/Overview',
	fullPath: '/observatory/Overview',
});

const mocks = vi.hoisted(() => {
	let resolveTrends: () => void = () => {};
	const trendsReady = new Promise<void>((resolve) => {
		resolveTrends = resolve;
	});
	return {
		trendsReady,
		resolveTrends: () => resolveTrends(),
		trendsStarted: vi.fn(),
		replace: vi.fn(),
	};
});

vi.mock('nuxt/app', async (importOriginal) => ({
	...(await importOriginal<typeof import('nuxt/app')>()),
	useRoute: () => route,
	useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock('@/components/Observatory/Overview.vue', () => ({
	default: { template: '<div>Overview content</div>' },
}));
vi.mock('@/components/Observatory/trends/Trends.vue', async () => {
	mocks.trendsStarted();
	await mocks.trendsReady;
	return { default: { template: '<div>Trends content</div>' } };
});
vi.mock('@/components/Observatory/data/Data.vue', () => ({
	default: { template: '<div>Data content</div>' },
}));

describe('Observatory tab loading', () => {
	it('shows a skeleton only for slow loads and ignores an outdated load', async () => {
		activeTabIndex.value = 0;
		const wrapper = mount(ObservatorySection, { global: { stubs: { BreadcrumbsBar: true } } });

		await vi.waitFor(() => expect(wrapper.text()).toContain('Overview content'));
		expect(wrapper.find('.custom-tab > div').classes()).not.toContain('tab-content-enter');
		await wrapper.findAll('[role="tab"]')[1]!.trigger('mousedown', { button: 0 });
		expect(wrapper.find('[role="status"]').exists()).toBe(false);
		expect(mocks.replace).toHaveBeenCalledWith('/observatory/Trends');
		await vi.waitFor(() => expect(mocks.trendsStarted).toHaveBeenCalled());
		await vi.waitFor(() =>
			expect(wrapper.find('[role="status"]').text()).toContain('Loading Trends')
		);

		await wrapper.findAll('[role="tab"]')[4]!.trigger('mousedown', { button: 0 });
		await vi.waitFor(() => expect(wrapper.text()).toContain('Data content'));
		expect(wrapper.find('[role="status"]').exists()).toBe(false);
		expect(wrapper.find('.custom-tab > div').classes()).not.toContain('tab-content-enter');

		mocks.resolveTrends();
		await flushPromises();
		expect(wrapper.text()).toContain('Data content');
		expect(wrapper.text()).not.toContain('Trends content');

		route.params.section = 'Data';
		route.path = '/observatory/Data';
		route.fullPath = '/observatory/Data';
		await flushPromises();
		mocks.replace.mockClear();
		route.params.section = 'Overview';
		route.path = '/observatory/Overview';
		route.fullPath = '/observatory/Overview?source=card#details';
		await vi.waitFor(() => expect(wrapper.text()).toContain('Overview content'));
		expect(wrapper.findAll('[role="tab"]')[0]!.attributes('aria-selected')).toBe('true');
		expect(mocks.replace).not.toHaveBeenCalled();
		wrapper.unmount();
	});
});
