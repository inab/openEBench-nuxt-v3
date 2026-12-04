import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import LicensesMain from '@/components/Observatory/trends/licenses/LicensesMain.vue';

const plots = vi.hoisted(() => {
	let resolve: () => void = () => {};
	const ready = new Promise<void>((done) => {
		resolve = done;
	});
	return { ready, resolve: () => resolve() };
});

vi.mock('~~/stores/observatory/trends', () => ({
	useTrends: () => ({
		errors: {},
		Loaded: { licensesSunburst: false, licensesOpenSource: false },
		LicensesSunburst: { data: { ids: [], parents: [], v: [], text: [] } },
		LicensesOpenSource: { data: {} },
		getLicensesSunburst: vi.fn(),
		getLicensesOpenSource: vi.fn(),
	}),
}));
vi.mock('~~/stores/observatory/index.js', () => ({
	useObservatory: () => ({ currentCollection: 'tools' }),
}));
vi.mock('@/components/Observatory/trends/licenses/PlotLicensesPie.vue', async () => {
	await plots.ready;
	return { __esModule: true, default: { template: '<div>Pie chart</div>' } };
});
vi.mock('@/components/Observatory/trends/licenses/PlotLicensesBars.vue', async () => {
	await plots.ready;
	return { __esModule: true, default: { template: '<div>Bar chart</div>' } };
});

describe('Trends chart loading', () => {
	it('keeps chart skeletons visible until the plotting components load', async () => {
		const wrapper = mount(LicensesMain, { global: { stubs: { PlotWOptions: true } } });

		expect(wrapper.text()).toContain('Licensing');
		expect(wrapper.findAll('[aria-busy="true"]')).toHaveLength(2);
		expect(wrapper.text()).not.toContain('Pie chart');

		plots.resolve();
		await vi.waitFor(() => {
			expect(wrapper.text()).toContain('Pie chart');
			expect(wrapper.text()).toContain('Bar chart');
		});
		expect(wrapper.findAll('[aria-busy="true"]')).toHaveLength(0);
		wrapper.unmount();
	});
});
