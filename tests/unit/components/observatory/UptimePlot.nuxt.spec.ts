// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import UptimePlot from '@/components/Tools/ToolEntry/Availability/Sections/Uptime/UptimePlot.vue';

const plotly = vi.hoisted(() => ({
	newPlot: vi.fn(),
	react: vi.fn(),
	relayout: vi.fn(),
	purge: vi.fn(),
}));

vi.mock('plotly.js-dist', () => ({ default: plotly }));

describe('uptime plot lifecycle', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	it('waits for an in-flight plot before purging it on unmount', async () => {
		let finishPlot!: () => void;
		plotly.newPlot.mockImplementation((element: HTMLElement) => {
			element.classList.add('js-plotly-plot');
			return new Promise<void>((resolve) => {
				finishPlot = resolve;
			});
		});
		const container = document.createElement('div');
		document.body.appendChild(container);
		const wrapper = mount(UptimePlot, { attachTo: container });
		await vi.waitFor(() => expect(plotly.newPlot).toHaveBeenCalledOnce());

		wrapper.unmount();
		expect(plotly.purge).not.toHaveBeenCalled();
		finishPlot();
		await flushPromises();
		expect(plotly.purge).toHaveBeenCalledOnce();
		container.remove();
	});
});
