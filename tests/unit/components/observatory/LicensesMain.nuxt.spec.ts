import { flushPromises, mount } from '@vue/test-utils';
import { reactive, nextTick } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LicensesMain from '@/components/Observatory/trends/licenses/LicensesMain.vue';

const plots = vi.hoisted(() => {
	let resolve: () => void = () => {};
	const ready = new Promise<void>((done) => {
		resolve = done;
	});
	return { ready, resolve: () => resolve() };
});

const store = reactive({
	errors: { licensesSunburst: false, licensesOpenSource: false },
	Loaded: { licensesSunburst: false, licensesOpenSource: false },
	LicensesSunburst: { data: { ids: [], parents: [], v: [], text: [] } },
	LicensesOpenSource: { data: {} },
	getLicensesSunburst: vi.fn(),
	getLicensesOpenSource: vi.fn(),
});
vi.mock('~~/stores/observatory/trends', () => ({ useTrends: () => store }));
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
	beforeEach(() => {
		store.errors.licensesSunburst = false;
		store.errors.licensesOpenSource = false;
		store.Loaded.licensesSunburst = false;
		store.Loaded.licensesOpenSource = false;
		store.getLicensesSunburst.mockReset();
		store.getLicensesOpenSource.mockReset();
	});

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

	it('retries only the failed plot, retains a failed retry, and recovers', async () => {
		const wrapper = mount(LicensesMain, {
			global: {
				stubs: {
					PlotWOptions: true,
					SupportContact: { template: '<div>Contact support</div>' },
					UButton: {
						emits: ['click'],
						template: '<button @click="$emit(\'click\')"><slot /></button>',
					},
					UIcon: true,
				},
			},
		});
		await flushPromises();
		store.getLicensesSunburst.mockClear();
		store.getLicensesOpenSource.mockClear();
		store.errors.licensesSunburst = true;
		await nextTick();

		expect(wrapper.text()).toContain('Chart data is unavailable.');
		expect(wrapper.text()).toContain('Bar chart');
		await wrapper.get('button').trigger('click');
		expect(store.getLicensesSunburst).toHaveBeenCalledTimes(1);
		expect(store.getLicensesOpenSource).not.toHaveBeenCalled();
		expect(wrapper.text()).toContain('Chart data is unavailable.');

		store.getLicensesSunburst.mockImplementation(() => {
			store.errors.licensesSunburst = false;
		});
		await wrapper.get('button').trigger('click');
		expect(wrapper.text()).toContain('Pie chart');
		expect(wrapper.text()).not.toContain('Chart data is unavailable.');
		wrapper.unmount();
	});

	it('shows one support area and retries both plots when both fail', async () => {
		const wrapper = mount(LicensesMain, {
			global: {
				stubs: {
					PlotWOptions: true,
					SupportContact: { template: '<div>Contact support</div>' },
					UButton: {
						emits: ['click'],
						template: '<button @click="$emit(\'click\')"><slot /></button>',
					},
					UIcon: true,
				},
			},
		});
		await flushPromises();
		store.getLicensesSunburst.mockClear();
		store.getLicensesOpenSource.mockClear();
		store.errors.licensesSunburst = true;
		store.errors.licensesOpenSource = true;
		await nextTick();

		expect(wrapper.text()).toContain('The chart data in this section could not be loaded.');
		expect(wrapper.text().match(/Contact support/g)).toHaveLength(1);
		expect(wrapper.findAll('button')).toHaveLength(1);
		await wrapper.get('button').trigger('click');
		expect(store.getLicensesSunburst).toHaveBeenCalledTimes(1);
		expect(store.getLicensesOpenSource).toHaveBeenCalledTimes(1);
		wrapper.unmount();
	});
});
