// @vitest-environment jsdom
import { createPinia, setActivePinia } from 'pinia';
import { mount, flushPromises } from '@vue/test-utils';
import { renderToString } from '@vue/server-renderer';
import { createSSRApp, nextTick, reactive } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import ToolSearchPage from '@/components/Tools/Search/ToolSearchPage.vue';

const { observatory, push } = vi.hoisted(() => ({ observatory: vi.fn(), push: vi.fn() }));
vi.mock('#app', () => ({ useNuxtApp: () => ({ $observatory: observatory }) }));
vi.mock('#app/composables/router', () => ({
	useRoute: () => route,
	useRouter: () => ({ push }),
}));
vi.mock('~~/stores/dashboard', () => ({
	useDashboard: () => ({ ResourcesCount: 100, getResourcesCount: vi.fn() }),
}));
vi.mock('@/components/Common/BreadcrumbsBar.vue', () => ({
	default: { template: '<div />' },
}));
vi.mock('@nuxt/ui/runtime/components/Icon.vue', () => ({
	default: { template: '<span />' },
}));
vi.mock('@nuxt/ui/runtime/components/Skeleton.vue', () => ({
	default: { template: '<div />' },
}));

const route = reactive({ path: '/tool', fullPath: '/tool', query: {} as Record<string, string> });
const emptyResult = { tools: [], total_tools: 0, stats: {} };

describe('tool search loading', () => {
	it('closes filters and offers support when a search fails', async () => {
		route.path = '/tool/search';
		route.fullPath = '/tool/search?type=web';
		route.query = { type: 'web' };
		observatory.mockRejectedValueOnce(new Error('offline'));
		const pinia = createPinia();
		setActivePinia(pinia);
		const wrapper = mount(ToolSearchPage, {
			global: {
				plugins: [pinia],
				stubs: {
					UIcon: true,
					USkeleton: true,
					UButton: { template: '<button><slot /></button>' },
				},
			},
		});
		await flushPromises();
		expect(wrapper.text()).toContain('Unable to load tools.');
		expect(wrapper.text()).toContain('Contact support');
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Contact support')!
			.trigger('click');
		expect(
			(wrapper.get('.tools-list__support input[id$="-subject"]').element as HTMLInputElement).value
		).toBe('OpenEBench Tools data loading issue');
		await wrapper.get('input[id$="-name"]').setValue('Alice');
		await wrapper.get('input[id$="-affiliation"]').setValue('BSC');
		await wrapper.get('textarea').setValue('Cannot load tools');
		expect(
			new URL(wrapper.get('.tools-list__support a').attributes('href')).searchParams.get('subject')
		).toBe('OpenEBench Tools data loading issue');
		expect(wrapper.text().match(/try again/gi)).toHaveLength(1);
		expect(wrapper.get('.tools-list__error').classes()).toContain('tools-list__empty');
		expect(wrapper.findAll('.filter-group[open]')).toHaveLength(0);
		wrapper.unmount();
		route.path = '/tool';
		route.fullPath = '/tool';
		route.query = {};
	});

	it('shows skeletons before and during searches, and an empty message only after they finish', async () => {
		const app = createSSRApp(ToolSearchPage);
		app.use(createPinia());
		app.component('USkeleton', { template: '<div />' });
		app.component('UIcon', { template: '<span />' });
		const html = await renderToString(app);
		expect(html).toContain('Loading tools...');
		expect(html).not.toContain('No tools found');

		let resolveSearch!: (result: typeof emptyResult) => void;
		observatory.mockReturnValueOnce(
			new Promise((resolve) => {
				resolveSearch = resolve;
			})
		);
		const pinia = createPinia();
		setActivePinia(pinia);
		const wrapper = mount(ToolSearchPage, {
			global: { plugins: [pinia], stubs: ['UIcon', 'USkeleton'] },
		});
		expect(wrapper.find('[role="status"]').exists()).toBe(true);
		expect(wrapper.text()).not.toContain('No tools found');
		resolveSearch(emptyResult);
		await flushPromises();
		expect(wrapper.text()).toContain('No tools found');

		observatory.mockReturnValueOnce(
			new Promise((resolve) => {
				resolveSearch = resolve;
			})
		);
		route.path = '/tool/search';
		route.query = { q: 'missing' };
		route.fullPath = '/tool/search?q=missing';
		await nextTick();
		expect(wrapper.find('[role="status"]').exists()).toBe(true);
		expect(wrapper.text()).not.toContain('No tools found');
		resolveSearch(emptyResult);
		await flushPromises();
		expect(wrapper.text()).toContain('No tools found');
		expect(wrapper.get('.tools-list__empty').text()).toContain('Try another search');
		await wrapper.get('#tool-search').setValue('missing');
		await wrapper.get('[aria-label="Clear search text"]').trigger('click');
		expect(push).toHaveBeenCalledWith('/tool');
		wrapper.unmount();
	});
});
