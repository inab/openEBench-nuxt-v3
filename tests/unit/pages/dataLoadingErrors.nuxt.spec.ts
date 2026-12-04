import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Benchmarking from '@/pages/benchmarking/index.vue';
import Projects from '@/pages/projects/index.vue';

const { store } = vi.hoisted(() => ({
	store: {
		getCommunities: [],
		getProjects: [],
		requestCommunitiesData: vi.fn(),
	},
}));

vi.mock('~~/stores/communities', () => ({ useCommunities: () => store }));

describe.each([
	{ name: 'Communities', component: Benchmarking, requestType: undefined },
	{ name: 'Projects', component: Projects, requestType: 'projects' },
])('$name loading errors', ({ name, component, requestType }) => {
	beforeEach(() => {
		store.requestCommunitiesData.mockReset();
	});

	it('offers an area-specific support draft and retries the failed request', async () => {
		store.requestCommunitiesData.mockRejectedValueOnce(new Error('offline'));
		const wrapper = await mountSuspended(component, {
			global: {
				stubs: {
					UButton: { template: '<button><slot /></button>' },
					UAccordion: { template: '<div />' },
					CommunityCard: { template: '<div>Loaded card</div>' },
					BreadcrumbsBar: true,
					USkeleton: true,
				},
			},
		});
		await flushPromises();
		expect(wrapper.get('[role="alert"]').text()).toContain('could not be loaded');
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Contact support')!
			.trigger('click');
		await wrapper.get('input[id$="-name"]').setValue('Alice');
		await wrapper.get('input[id$="-affiliation"]').setValue('BSC');
		await wrapper.get('textarea').setValue('Cannot load data');
		const href = wrapper.get('a').attributes('href')!;
		expect(href.startsWith('mailto:openebench-support@bsc.es?')).toBe(true);
		expect(new URL(href).searchParams.get('subject')).toBe(`OpenEBench ${name} data loading issue`);

		let resolveRequest!: (data: object[]) => void;
		store.requestCommunitiesData.mockReturnValueOnce(
			new Promise((resolve) => {
				resolveRequest = resolve;
			})
		);
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Try again')!
			.trigger('click');
		expect(store.requestCommunitiesData).toHaveBeenLastCalledWith(
			...(requestType ? [requestType] : [])
		);
		expect(wrapper.find('.loading-skeleton').exists()).toBe(true);
		resolveRequest([{ _id: '1', name: 'Loaded' }]);
		await flushPromises();
		expect(wrapper.text()).toContain('Loaded card');
		expect(wrapper.find('[role="alert"]').exists()).toBe(false);
		wrapper.unmount();
	});
});
