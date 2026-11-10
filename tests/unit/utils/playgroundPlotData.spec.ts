import { describe, expect, it } from 'vitest';
import { buildLinePlotData, buildRadarPlotData } from '~/utils/playgroundPlotData';

describe('playground widget data', () => {
	it('builds radar participants and metric descriptions in the widget format', () => {
		const result = buildRadarPlotData('dataset', 'Tool', { modification: '2024-01-01' }, [
			{ id: 'one', label: 'accuracy', value: 0.8, error: 0.1 },
			{ id: 'two', label: 'speed', value: 2, error: 0 },
		]);

		expect(result.challenge_participants).toEqual([
			{ label: 'Tool', metric_id: 'accuracy', values: [{ v: 0.8, e: 0.1 }] },
			{ label: 'Tool', metric_id: 'speed', values: [{ v: 2, e: 0 }] },
		]);
		expect(result.visualization.representations[0]?.metrics_series).toEqual([
			{ metric_id: 'accuracy', title: 'accuracy' },
			{ metric_id: 'speed', title: 'speed' },
		]);
	});

	it('builds paired x and y metric series for every line', () => {
		const result = buildLinePlotData('dataset', { modification: '2024-01-01' }, 'FPR', 'TPR', [
			{ name: 'Tool', metric_id: 'TPR', x_value: [0, 0.5], y_value: [0.2, 0.9], t_error: [0.1] },
		]);

		expect(result.inline_data.challenge_participants).toEqual([
			{ label: 'Tool', metric_id: 'x', values: [0, 0.5] },
			{
				label: 'Tool',
				metric_id: 'y',
				values: [
					{ v: 0.2, e: 0.1 },
					{ v: 0.9, e: 0 },
				],
			},
		]);
		expect(result.inline_data.visualization.representations[0]?.metrics_series).toEqual([
			{ axis: 'x', metric_id: 'x', title: 'FPR' },
			{ axis: 'y', metric_id: 'y', title: 'TPR' },
		]);
	});
});
