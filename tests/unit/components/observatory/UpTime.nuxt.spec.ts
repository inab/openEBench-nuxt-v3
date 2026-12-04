// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { describe, expect, it, vi } from 'vitest';
import UpTime from '@/components/Tools/ToolEntry/Availability/Sections/Uptime/UpTime.vue';
import { useToolEntryStore } from '~~/stores/tool_entry';

vi.mock('@/components/Tools/ToolEntry/Availability/Sections/Uptime/UptimePlot.vue', () => ({
	default: { template: '<div />' },
}));

describe('uptime ranges', () => {
	it('keeps the summary based on the longest available range when switching tabs', async () => {
		setActivePinia(createPinia());
		const store = useToolEntryStore();
		const url = 'https://example.org/';
		store.updateTool({ type: ['web'], webpage: [{ term: url }] });
		vi.spyOn(store, 'retrieveWebAvailabilityStatuses').mockResolvedValue({ [url]: 'UP' });
		vi.spyOn(store, 'retrieveWebAvailability').mockImplementation(async () => {
			store.webAvailability = {
				week: [
					{ date: '2026-12-03', code: 200 },
					{ date: '2026-12-04', code: 200 },
				],
				month: [
					{ date: '2026-12-01', code: 500 },
					{ date: '2026-12-02', code: 200 },
					{ date: '2026-12-03', code: 200 },
					{ date: '2026-12-04', code: 200 },
				],
				sixMonths: [
					{ date: '2026-11-29', code: 500 },
					{ date: '2026-11-30', code: 200 },
					{ date: '2026-12-01', code: 200 },
					{ date: '2026-12-02', code: 200 },
					{ date: '2026-12-03', code: 200 },
					{ date: '2026-12-04', code: 200 },
				],
			};
		});
		const wrapper = mount(UpTime, {
			global: {
				stubs: {
					UptimePlot: true,
					UIcon: true,
					USkeleton: true,
					UTabs: {
						props: ['items', 'modelValue'],
						emits: ['update:modelValue'],
						template:
							'<div><button v-for="item in items" :key="item.key" @click="$emit(\'update:modelValue\', item.key)">{{ item.label }}</button></div>',
					},
				},
			},
		});
		await flushPromises();
		expect(wrapper.get('.status-cell:nth-child(2) .status-text').text()).toBe('5');
		for (const label of ['Month', '6 months', 'Week']) {
			await wrapper
				.findAll('button')
				.find((button) => button.text() === label)!
				.trigger('click');
			expect(wrapper.get('.status-cell:nth-child(2) .status-text').text()).toBe('5');
		}
		wrapper.unmount();
	});

	it('counts all available calendar days across unknown records without a 180-day cap', async () => {
		setActivePinia(createPinia());
		const store = useToolEntryStore();
		const url = 'https://example.org/';
		store.updateTool({ type: ['web'], webpage: [{ term: url }] });
		vi.spyOn(store, 'retrieveWebAvailabilityStatuses').mockResolvedValue({ [url]: 'UP' });
		const end = Date.UTC(2026, 11, 4);
		vi.spyOn(store, 'retrieveWebAvailability').mockImplementation(async () => {
			store.webAvailability = {
				week: [{ date: new Date(end).toISOString(), code: 200 }],
				month: [],
				sixMonths: Array.from({ length: 190 }, (_, index) => ({
					date: new Date(end - (189 - index) * 86_400_000).toISOString(),
					code: index === 180 ? null : 200,
				})),
			};
		});
		const wrapper = mount(UpTime, {
			global: { stubs: { UptimePlot: true, UIcon: true, USkeleton: true, UTabs: true } },
		});
		await flushPromises();
		expect(wrapper.get('.status-cell:nth-child(2) .status-text').text()).toBe('190');
		wrapper.unmount();
	});

	it('counts the current down period and stops at the last known up day', async () => {
		setActivePinia(createPinia());
		const store = useToolEntryStore();
		const url = 'https://example.org/';
		store.updateTool({ type: ['web'], webpage: [{ term: url }] });
		vi.spyOn(store, 'retrieveWebAvailabilityStatuses').mockResolvedValue({ [url]: 'DOWN' });
		vi.spyOn(store, 'retrieveWebAvailability').mockImplementation(async () => {
			store.webAvailability = {
				week: [],
				month: [
					{ date: '2026-12-04', code: 500 },
					{ date: '2026-12-01', code: 200 },
					{ date: '2026-12-03', code: null },
					{ date: '2026-12-02', code: 500 },
				],
				sixMonths: [],
			};
		});
		const wrapper = mount(UpTime, {
			global: { stubs: { UptimePlot: true, UIcon: true, USkeleton: true, UTabs: true } },
		});
		await flushPromises();
		expect(wrapper.get('.status-cell:first-child .status-text').text()).toBe('DOWN');
		expect(wrapper.get('.status-cell:nth-child(2) .status-text').text()).toBe('3');
		wrapper.unmount();
	});

	it('updates the summary when a different monitored URL is selected', async () => {
		setActivePinia(createPinia());
		const store = useToolEntryStore();
		const first = 'https://first.example/';
		const second = 'https://second.example/';
		store.updateTool({ type: ['web'], webpage: [{ term: first }, { term: second }] });
		vi.spyOn(store, 'retrieveWebAvailabilityStatuses').mockResolvedValue({
			[first]: 'UP',
			[second]: 'DOWN',
		});
		vi.spyOn(store, 'retrieveWebAvailability').mockImplementation(async (urls) => {
			store.webAvailability = {
				week:
					urls[0] === first
						? [
								{ date: '2026-12-03', code: 200 },
								{ date: '2026-12-04', code: 200 },
							]
						: [{ date: '2026-12-04', code: 500 }],
				month: [],
				sixMonths: [],
			};
		});
		const wrapper = mount(UpTime, {
			global: { stubs: { UptimePlot: true, UIcon: true, USkeleton: true, UTabs: true } },
		});
		await flushPromises();
		expect(wrapper.get('.status-cell:nth-child(2) .status-text').text()).toBe('2');
		await wrapper.findAll('.url-chip')[1]!.trigger('click');
		await flushPromises();
		expect(wrapper.get('.status-cell:first-child .status-text').text()).toBe('DOWN');
		expect(wrapper.get('.status-cell:nth-child(2) .status-text').text()).toBe('1');
		wrapper.unmount();
	});
});
