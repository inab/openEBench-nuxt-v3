export interface PlaygroundRadarParticipant {
	id: string;
	label: string;
	value: number | null;
	error: number;
}

export interface PlaygroundLineParticipant {
	name: string;
	metric_id: string;
	x_value: number[];
	y_value: number[];
	t_error: number[];
}

export function buildRadarPlotData(
	id: string,
	name: string,
	dates: { modification: string },
	participants: PlaygroundRadarParticipant[]
) {
	return {
		_id: id,
		challenge_participants: participants.map((participant) => ({
			label: name,
			metric_id: participant.label,
			values: [{ v: participant.value, e: participant.error }],
		})),
		visualization: {
			dates,
			representations: [
				{
					type: 'radar-plot',
					metrics_series: participants.map((participant) => ({
						metric_id: participant.label,
						title: participant.label,
					})),
				},
			],
		},
	};
}

export function buildLinePlotData(
	id: string,
	dates: { modification: string },
	xAxis: string,
	yAxis: string,
	participants: PlaygroundLineParticipant[]
) {
	return {
		_id: id,
		dates,
		inline_data: {
			challenge_participants: participants.flatMap((participant) => [
				{ label: participant.name, metric_id: 'x', values: participant.x_value },
				{
					label: participant.name,
					metric_id: 'y',
					values: participant.y_value.map((value, index) => ({
						v: value,
						e: participant.t_error[index] ?? 0,
					})),
				},
			]),
			visualization: {
				representations: [
					{
						type: 'line-plot',
						metrics_series: [
							{ axis: 'x', metric_id: 'x', title: xAxis },
							{ axis: 'y', metric_id: 'y', title: yAxis },
						],
					},
				],
			},
		},
	};
}
