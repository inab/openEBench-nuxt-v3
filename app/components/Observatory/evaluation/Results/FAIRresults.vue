<template>
	<div class="my-5">
		<div v-if="resultsStore.evaluationError">
			<UAlert color="error" variant="soft" :description="resultsStore.evaluationError" />
			<SupportContact area="Observatory" class="mt-3" />
		</div>
		<div v-else-if="!results" class="grid grid-cols-1 md:grid-cols-2 gap-6">
			<USkeleton v-for="index in 4" :key="index" class="h-64 w-full" />
		</div>
		<div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
			<ResultsCardExpansible
				v-for="dimension in dimensions"
				:key="dimension.id"
				:title="dimension.title"
				:description="dimension.description"
				:score="results[dimension.id]"
				:indicators="
					dimension.indicators.map((indicator) => ({
						...indicator,
						score: results?.[indicator.id],
					}))
				"
				:strengths="feedbackPoints(dimension.id, 'strengths')"
				:improvements="feedbackPoints(dimension.id, 'improvements')"
				:items="dimension.items"
				:indicators-label="dimension.labels"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useResultStore } from '~~/stores/observatory/evaluation/results';
import ResultsCardExpansible from './ResultsCardExpansible.vue';
import { findability, accessibility, interoperability, reusability } from './indicatorsTableItems';
import SupportContact from '@/components/Common/SupportContact.vue';

const resultsStore = useResultStore();
const results = computed<Record<string, number> | null>(() => resultsStore.fAIRIndicatorsTool);

const dimensions = [
	{
		id: 'F',
		title: 'Findability',
		description: 'How easily software and its metadata can be discovered by humans and machines.',
		items: findability,
		labels: ['F1', 'F2', 'F3'],
		indicators: [
			{ id: 'F1', title: 'Identity uniqueness' },
			{ id: 'F2', title: 'Existence of metadata' },
			{ id: 'F3', title: 'Discoverability' },
		],
	},
	{
		id: 'A',
		title: 'Accessibility',
		description: 'Whether users can obtain, install, and run the software without barriers.',
		items: accessibility,
		labels: ['A1', 'A2', 'A3'],
		indicators: [
			{ id: 'A1', title: 'Availability of a working version' },
			{ id: 'A3', title: 'Unrestricted access' },
		],
	},
	{
		id: 'I',
		title: 'Interoperability',
		description: 'Whether the software can work with other tools, data formats, and platforms.',
		items: interoperability,
		labels: ['I1', 'I2', 'I3'],
		indicators: [
			{ id: 'I1', title: 'Data formats and practices' },
			{ id: 'I2', title: 'Software integration' },
			{ id: 'I3', title: 'Dependencies availability' },
		],
	},
	{
		id: 'R',
		title: 'Reusability',
		description: 'Whether the software can be reused, adapted, and cited by others.',
		items: reusability,
		labels: ['R1', 'R2', 'R3', 'R4'],
		indicators: [
			{ id: 'R1', title: 'Usage documentation' },
			{ id: 'R2', title: 'License' },
			{ id: 'R3', title: 'Recognition and governance' },
			{ id: 'R4', title: 'Versioning and historical traceability' },
		],
	},
];

function feedbackPoints(id: string, category: 'strengths' | 'improvements'): string[] {
	const points = resultsStore.fAIRIndicatorsFeedback?.[id]?.[category];
	if (!Array.isArray(points)) return [];
	const cleaned = points.filter(
		(point): point is string => typeof point === 'string' && !!point.trim()
	);
	return id === 'I' && category === 'strengths' ? cleaned : cleaned.slice(0, 3);
}
</script>
