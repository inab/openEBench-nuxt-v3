import { flushPromises, mount } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import Index from '@/pages/dashboard/index.vue';
import DashboardAction from '@/components/Dashboard/DashboardAction.vue';
import authMiddleware from '../../../../app/middleware/requireAuth';

const mockFetch = vi.hoisted(() => vi.fn());

vi.mock('#build/fetch.client.mjs', async (importOriginal) => {
	const original = await importOriginal<typeof import('#build/fetch')>();
	return {
		$fetch: new Proxy(original.$fetch, {
			apply(target, thisArg, args) {
				if (mockFetch.getMockImplementation()) return mockFetch(...args);
				return Reflect.apply(target, thisArg, args);
			},
		}),
	};
});

vi.mock('~~/stores/user', async () => {
	const { reactive } = await import('vue');
	return {
		useUser: () =>
			reactive({
				getUserCommunitiesRoles: [] as { role: string }[],
				setUserCommunitiesRoles: vi.fn(),
			}),
	};
});

vi.mock('@/middleware/requireAuth', () => ({
	default: vi.fn((context) => {
		const { auth } = context;

		if (!auth || (auth.authenticatedOnly && context.auth.status === 'unauthenticated')) {
			context.redirect('/login-required');
		}
	}),
}));

describe('Dashboard Index', () => {
	beforeEach(() => {
		mockFetch.mockReset();
		mockFetch.mockResolvedValue([]);
		vi.clearAllMocks();
	});

	afterEach(() => {
		mockFetch.mockReset();
	});

	it('allows authenticated users', () => {
		const context = {
			redirect: vi.fn(),
			auth: { authenticatedOnly: true, status: 'authenticated' },
		};

		authMiddleware(context);
		expect(context.redirect).not.toHaveBeenCalled();
	});

	it('does not render user-specific content for unauthenticated user', async () => {
		const context = {
			redirect: vi.fn(),
			auth: { authenticatedOnly: true, status: 'unauthenticated' },
		};

		authMiddleware(context);
		expect(context.redirect).toHaveBeenCalledWith('/login-required');
	});

	it('renders the dashboard header with authenticated user', () => {
		const wrapper = mount(Index, {
			global: {
				stubs: ['NuxtLink'],
			},
		});

		const hour = new Date().getHours();
		const text = hour < 12 ? 'Good morning,' : hour < 18 ? 'Good afternoon,' : 'Good evening,';

		const header = wrapper.find('.dashboard__header__title');
		expect(header.exists()).toBe(true);
		expect(header.text()).toBe(text);
	});

	it('updates totalMetrics with the length of fetched data', async () => {
		const mockResponse = [
			{ id: 1, name: 'Metric 1' },
			{ id: 2, name: 'Metric 2' },
		];

		mockFetch.mockResolvedValue(mockResponse);

		const wrapper = mount(Index, {
			global: {
				stubs: ['NuxtLink'],
			},
		});

		await wrapper.vm.countTotalMetrics();

		expect(wrapper.vm.totalMetrics).toEqual(mockResponse.length);
		expect(mockFetch).toHaveBeenCalledWith(
			expect.stringMatching(/staged\/Metrics$/),
			expect.any(Object)
		);
	});

	it('update totalTools with the length of fetched data', async () => {
		const mockResponse = [
			{ id: 1, name: 'Tool 1' },
			{ id: 2, name: 'Tool 2' },
			{ id: 3, name: 'Tool 3' },
		];

		mockFetch.mockResolvedValue(mockResponse);

		const wrapper = mount(Index, {
			global: {
				stubs: ['NuxtLink'],
			},
		});

		await wrapper.vm.countTotalTools();

		expect(wrapper.vm.totalTools).toEqual(mockResponse.length);
		expect(mockFetch).toHaveBeenCalledWith(
			expect.stringMatching(/staged\/Tool$/),
			expect.any(Object)
		);
	});

	it('update totalCommunities with the length of fetched data', async () => {
		const mockResponse = [
			{ id: 1, name: 'Community 1' },
			{ id: 2, name: 'Community 2' },
			{ id: 3, name: 'Community 3' },
		];

		mockFetch.mockResolvedValue(mockResponse);

		const wrapper = mount(Index, {
			global: {
				stubs: ['NuxtLink'],
			},
		});

		await wrapper.vm.countTotalCommunities();

		expect(wrapper.vm.totalCommunities).toEqual(mockResponse.length);
		expect(mockFetch).toHaveBeenCalledWith(
			expect.stringMatching(/staged\/Community$/),
			expect.any(Object)
		);
	});

	it('update totalContacts with the length of fetched data', async () => {
		const mockResponse = [
			{ id: 1, name: 'Contact 1' },
			{ id: 2, name: 'Contact 2' },
			{ id: 3, name: 'Contact 3' },
		];

		mockFetch.mockResolvedValue(mockResponse);

		const wrapper = mount(Index, {
			global: {
				stubs: ['NuxtLink'],
			},
		});

		await wrapper.vm.countTotalContacts();

		expect(wrapper.vm.totalContacts).toEqual(mockResponse.length);
		expect(mockFetch).toHaveBeenCalledWith(
			expect.stringMatching(/staged\/Contact$/),
			expect.any(Object)
		);
	});

	it('disables affected actions after failures and restores them after successful requests', async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		mockFetch.mockRejectedValue(new Error('offline'));
		const wrapper = mount(Index, { global: { stubs: ['NuxtLink'] } });
		await flushPromises();
		await wrapper.vm.countTotalMetrics();
		await wrapper.vm.countTotalCommunities();
		await wrapper.vm.$nextTick();

		expect(wrapper.get('[role="alert"]').text()).toContain('could not be loaded');
		for (const text of [
			'Create submission',
			'View submission',
			'Contribute',
			'See Communications',
			'Projects & Communities',
			'Explore Metrics',
		]) {
			const action = wrapper
				.findAllComponents(DashboardAction)
				.find((item) => item.props('label') === text);
			expect(action?.get('button').attributes('disabled')).toBeDefined();
		}
		expect(wrapper.text()).toContain('Metrics could not be loaded.');
		expect(wrapper.text()).toContain('Projects and communities could not be loaded.');
		expect(wrapper.text()).toContain('Plots Playground');
		expect(wrapper.text()).toContain('View submission');
		expect(wrapper.text()).toContain('See Communications');
		expect(wrapper.get('[role="alert"]').text()).toContain('Explore Metrics');
		expect(wrapper.get('[role="alert"]').text()).toContain('Projects & Communities');
		expect(wrapper.get('[role="alert"]').text()).toContain('View submission');
		expect(wrapper.get('[role="alert"]').text()).toContain('See Communications');
		expect(wrapper.text()).toContain('Contact support');
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Contact support')!
			.trigger('click');
		expect((wrapper.get('input[id$="-subject"]').element as HTMLInputElement).value).toBe(
			'OpenEBench Dashboard data loading issue'
		);

		mockFetch.mockResolvedValue([{ representation_hints: { visualization: 'bar' } }]);
		await wrapper.vm.countTotalMetrics();
		await wrapper.vm.$nextTick();
		expect(wrapper.text()).toContain('Projects and communities could not be loaded.');
		expect(
			wrapper
				.findAllComponents(DashboardAction)
				.find((item) => item.props('label') === 'Explore Metrics')
				?.props('disabled')
		).toBe(false);
		expect(
			wrapper
				.findAllComponents(DashboardAction)
				.find((item) => item.props('label') === 'Create submission')
				?.props('disabled')
		).toBe(false);
		for (const label of ['View submission', 'See Communications']) {
			expect(
				wrapper
					.findAllComponents(DashboardAction)
					.find((item) => item.props('label') === label)
					?.props('disabled')
			).toBe(false);
		}
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Try again')!
			.trigger('click');
		await flushPromises();
		expect(wrapper.find('[role="alert"]').exists()).toBe(false);
		expect(wrapper.text()).toContain('1 plots');
		expect(
			wrapper
				.findAllComponents(DashboardAction)
				.find((item) => item.props('label') === 'Explore Metrics')
				?.props('disabled')
		).toBe(false);
		await wrapper.vm.countTotalMetrics();
		expect(wrapper.vm.metricsByType[0].total).toBe(1);
		wrapper.unmount();
		error.mockRestore();
	});

	it('shows a loading indicator in actions while availability is being checked', () => {
		mockFetch.mockReturnValue(new Promise(() => {}));
		const wrapper = mount(Index, { global: { stubs: ['NuxtLink'] } });
		const action = wrapper
			.findAllComponents(DashboardAction)
			.find((item) => item.props('label') === 'Explore Metrics')!;
		expect(action.get('button').attributes('disabled')).toBeDefined();
		expect(action.text()).toContain('Checking availability');
		expect(action.find('.dashboard-action__spinner').exists()).toBe(true);
		wrapper.unmount();
	});

	it('shows empty lists without disabling creation, and preserves admin access to create communities', async () => {
		mockFetch.mockResolvedValue([]);
		const wrapper = mount(Index, { global: { stubs: ['NuxtLink'] } });
		await flushPromises();
		await wrapper.vm.countTotalMetrics();
		await wrapper.vm.countTotalCommunities();
		await wrapper.vm.$nextTick();
		expect(wrapper.text()).toContain('No metrics are available.');
		expect(wrapper.text()).toContain('No projects or communities are available.');
		expect(
			wrapper
				.findAllComponents(DashboardAction)
				.find((item) => item.props('label') === 'Create submission')
				?.props('disabled')
		).toBe(false);
		expect(
			wrapper
				.findAllComponents(DashboardAction)
				.find((item) => item.props('label') === 'Projects & Communities')
				?.props('disabled')
		).toBe(true);
		wrapper.vm.userStore.getUserCommunitiesRoles.push({ role: 'admin' });
		await wrapper.vm.$nextTick();
		expect(wrapper.vm.communitiesDisabled).toBe(false);
		wrapper.unmount();
	});
});
