<template>
	<div class="bar-plot">
		<div class="bar-description pb-4">
			Radar plots in OpenEBench present multi-dimensional data in a circular format, allowing for a
			comprehensive visualization of performance across multiple categories or metrics. Each axis
			represents a specific metric, and the plotted points show the relative performance of
			different tools or options across all dimensions. This enables users to easily compare and
			assess the strengths and weaknesses of various contenders at a glance.
		</div>
		<div class="w-100 pt-1">
			<div v-if="isLoadingGraphBar" class="loader-container mt-5">
				<img
					src="~/assets/images/201805.OpenEBench.logo.Animated.0050secs.gif"
					alt="Loader GIF"
					class="loader"
				/>
			</div>
			<div v-else>
				<div class="row">
					<div class="col-12 col-lg-8">
						<widget-element :key="widgetKey" :data="preparedBar" :type="type"></widget-element>
					</div>
					<div class="col-12 col-lg-4">
						<UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
							<UFormField
								v-for="participant in state.challenge_participants"
								:key="participant.id"
								name="tool"
								class="form-group__block"
							>
								<div class="form-group__block__title">
									{{ `Tool Name: ${participant.id}` }}
								</div>
								<div class="input-row">
									<div class="input-row-group">
										<div class="mr-2 input-row-group__title">Value:</div>
										<UInput
											v-model="participant.value"
											class="form-control custom-entry-input"
											autocomplete="off"
										/>
									</div>
									<div class="input-row-group">
										<div class="mr-2 input-row-group__title">Error:</div>
										<UInput
											v-model="participant.error"
											class="form-control custom-entry-input"
											autocomplete="off"
										/>
									</div>
								</div>
								<div class="input-row">
									<div class="input-row-group">
										<div class="mr-2 input-row-group__title">Label:</div>
										<UInput
											v-model="participant.label"
											class="form-control custom-entry-input"
											autocomplete="off"
											disabled
										/>
									</div>
								</div>
							</UFormField>
							<div v-if="hasDataError" class="w-100">
								<div class="alert alert-danger" role="alert">
									{{ hasDataErrorMessage }}
								</div>
							</div>
							<div class="form-footer pt-3 d-flex justify-content-end">
								<UButton class="" type="submit"> Generate plot </UButton>
							</div>
						</UForm>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { array, object, safeParse } from 'valibot';
import type { FormSubmitEvent } from '#ui/types';
import { buildRadarPlotData } from '~/utils/playgroundPlotData';

import demo_bar from './templates/RADARPLOT.json';
const isLoadingGraphBar = ref(true);

interface RadarPlotParticipant {
	id: string;
	label: string;
	value: number | null;
	error: number;
}
interface RadarFormParticipant {
	id: string;
	label: string;
	value: string;
	error: string;
}
const preparedBar = ref('');
const type = ref<string>('radar-plot');
const hasDataError = ref(false);
const hasDataErrorMessage = ref('');
const widgetKey = ref(0);

const state = ref({
	challenge_participants: [] as RadarFormParticipant[],
});

const schema = object({
	challenge_participants: array(object({})),
});

getPreparedData();
function getPreparedData() {
	const bar = demo_bar;
	const barVisualization = bar.visualization;
	const prepared = {
		_id: bar._id,
		name: bar.name,
		inline_data: {
			challenge_participants: [] as RadarPlotParticipant[],
			visualization: {
				dates: barVisualization.dates,
				type: barVisualization.type,
				schema_url: barVisualization.schema_url,
			},
		},
	};
	for (const [_key, value] of Object.entries(bar.assessments)) {
		const preparedParticipant: RadarPlotParticipant = {
			id: value._id,
			label: value.label,
			value: value.value,
			error: value.error,
		};
		prepared.inline_data.challenge_participants.push(preparedParticipant);
	}

	state.value.challenge_participants = prepared.inline_data.challenge_participants.map(
		(participant) => ({
			...participant,
			value: String(participant.value ?? ''),
			error: String(participant.error ?? ''),
		})
	);
	regeneratePlot(prepared.inline_data.challenge_participants);
}

function regeneratePlot(newData: RadarPlotParticipant[]) {
	preparedBar.value = JSON.stringify(
		buildRadarPlotData(demo_bar._id, demo_bar.name, demo_bar.visualization.dates, newData)
	);
	widgetKey.value++;
}

type Schema = import('valibot').InferOutput<typeof schema>;

async function onSubmit(_event: FormSubmitEvent<Schema>) {
	const result = safeParse(schema, state.value);
	hasDataError.value = false;
	hasDataErrorMessage.value = '';

	if (result.success) {
		const data = state.value.challenge_participants.map((item) => {
			const metricValueString =
				typeof item.value === 'string' ? item.value : String(item.value || '');
			const itemMetric = metricValueString.replace(',', '.');
			const metricValue = parseFloat(itemMetric);

			const metricErrorString =
				typeof item.error === 'string' ? item.error : String(item.error || '');
			const itemMetricError = metricErrorString.replace(',', '.');
			const metricValueError = parseFloat(itemMetricError);

			return {
				id: item.id,
				label: item.label,
				value: isNaN(metricValue) ? null : metricValue,
				error: metricValueError,
			};
		});

		if (data.some((item) => item.value === null || !Number.isFinite(item.error))) {
			hasDataError.value = true;
			hasDataErrorMessage.value = 'Enter a valid number for each value and error.';
			return;
		}
		regeneratePlot(data);
	}
}

onMounted(async () => {
	await import('@inb/oeb-widgets-graphs').then(() => {
		isLoadingGraphBar.value = false;
	});
});
</script>

<style lang="scss" scoped>
.input-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 20px;
	&-group {
		display: block;
		align-items: center;
		gap: 10px;
		&__title {
			font-weight: 500;
			font-size: 13px;
		}
	}
}
.form-group__block {
	font-size: 16px;
	border: 1px solid #e5e7eb;
	padding: 10px 14px 10px 10px;
	border-radius: 5px;
	margin-top: 2px !important;
	box-shadow: rgba(0, 0, 0, 0.08) 0px 4px 12px;
	label {
		font-size: 16px;
	}
	&__title {
		font-weight: 700;
		font-size: 16px;
	}
}
.loader-container {
	display: flex;
	justify-content: center;
	align-items: center;
	height: 100%;
	.loader {
		max-height: 130px;
	}
}
</style>
