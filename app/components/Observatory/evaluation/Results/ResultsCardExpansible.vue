<template>
	<div class="result-card h-full">
		<UCard class="h-full flex flex-col" :ui="{ body: 'px-3 py-3 sm:p-3 flex flex-col flex-1' }">
			<div class="result-card-header flex justify-between gap-4">
				<div>
					<h6>{{ title }}</h6>
					<p class="text-sm text-gray-600">{{ description }}</p>
				</div>
				<span class="text-3xl text-primaryOeb-500">{{ formatScore(score) }}</span>
			</div>
			<div class="flex gap-2 my-4">
				<div
					v-for="indicator in indicators"
					:key="indicator.id"
					class="indicator-segment flex-1 min-w-0"
					:title="indicator.title"
				>
					<span class="indicator-label text-sm font-medium">{{ indicator.id }}</span>
					<div
						class="indicator-track"
						:aria-label="`${indicator.id}: ${formatScore(indicator.score)}`"
					>
						<div class="indicator-fill" :style="{ width: scoreWidth(indicator.score) }" />
					</div>
					<span class="text-xs">{{ formatScore(indicator.score) }}</span>
				</div>
			</div>
			<div v-for="section in feedbackSections" :key="section.id" class="mb-2 text-sm">
				<button
					type="button"
					class="feedback-toggle font-medium"
					:aria-expanded="feedbackOpen[section.id]"
					:aria-controls="`${feedbackId}-${section.id}`"
					@click="feedbackOpen[section.id] = !feedbackOpen[section.id]"
				>
					<span class="feedback-arrow" aria-hidden="true">▸</span>
					{{ section.label }}
				</button>
				<div
					:id="`${feedbackId}-${section.id}`"
					class="feedback-panel"
					:class="{ 'feedback-panel--open': feedbackOpen[section.id] }"
					:aria-hidden="!feedbackOpen[section.id]"
					:inert="!feedbackOpen[section.id]"
				>
					<div class="feedback-panel-clip">
						<ul class="list-disc pl-5 pt-2">
							<li v-for="(point, index) in section.points" :key="index">{{ point }}</li>
						</ul>
					</div>
				</div>
			</div>
			<div class="grid justify-items-end mt-auto pt-2">
				<UButton
					class="text-primaryOeb-500 text-xs expandBtn"
					variant="ghost"
					trailing
					icon="i-heroicons-arrows-pointing-out-16-solid"
					@click="openDialog()"
				>
					Detailed results
				</UButton>
			</div>
		</UCard>
	</div>

	<!-- Detailed results -->
	<Teleport to="body">
		<div
			v-if="dialog"
			class="fixed z-50 inset-0 bg-gray-600/50 overflow-y-auto h-full w-full flex center-text items-center justify-center"
			@click.self="closeDialog"
		>
			<div
				:class="[
					'relative mx-auto p-4 border w-11/12 md:w-2/3 shadow-lg rounded-md bg-white max-h-[80vh] overflow-y-auto',
					dialogAnimation,
				]"
			>
				<header class="border-b border-gray-200 pb-4">
					<h2 class="text-xl font-semibold text-primaryOeb-500 mb-1">{{ title }}</h2>
					<p class="text-sm text-gray-500 mb-0">Detailed indicators</p>
				</header>

				<IndicatorsTable :indicators="items" :ids-main-indicators="indicatorsLabel" class="mt-4" />

				<aside id="types" class="mt-5 flex gap-3 rounded-lg bg-blue-50 p-4 text-sm text-gray-700">
					<UIcon
						name="i-heroicons-information-circle"
						class="w-5 h-5 shrink-0 text-primaryOeb-500"
						aria-hidden="true"
					/>
					<div>
						<p class="font-semibold text-gray-900 mb-1">About software categories</p>
						<p class="mb-2">
							Not all indicators apply to every kind of software. For example, accessibility
							requirements differ between a web application and a command-line tool.
						</p>
						<p class="mb-0">
							APIs, web applications, suites, workbenches and databases are considered “web” tools.
							All other software is considered “non-web”.
						</p>
					</div>
				</aside>
				<div class="flex justify-end mt-4">
					<UButton variant="ghost" @click="closeDialog">Close</UButton>
				</div>
			</div>
		</div>
	</Teleport>
</template>
<script setup lang="ts">
import { computed, reactive, ref, useId, watch } from 'vue';
import IndicatorsTable from './IndicatorsTable.vue';

// PROPS
const props = defineProps<{
	title: string;
	description: string;
	score?: number | null;
	indicators: { id: string; title: string; score?: number | null }[];
	strengths: string[];
	improvements: string[];
	items: { id: string; type?: string; name?: string; avatar?: string }[];
	indicatorsLabel: string[];
}>();

const dialog = ref(false);
const dialogAnimation = ref('an1');
const feedbackId = useId();
const feedbackOpen = reactive({ strengths: false, improvements: false });
const feedbackSections = computed(() =>
	[
		{ id: 'strengths' as const, label: 'Strengths', points: props.strengths },
		{ id: 'improvements' as const, label: 'How to improve', points: props.improvements },
	].filter((section) => section.points.length)
);

const formatScore = (score?: number | null) =>
	typeof score === 'number' && Number.isFinite(score) ? score.toFixed(2) : 'N/A';
const scoreWidth = (score?: number | null) =>
	typeof score === 'number' && Number.isFinite(score)
		? `${Math.max(0, Math.min(1, score)) * 100}%`
		: '0%';

// Methods
const openDialog = () => {
	dialog.value = true;
};
const closeDialog = () => {
	dialogAnimation.value = 'an2';
	setTimeout(() => {
		dialog.value = false;
		dialogAnimation.value = 'an1';
	}, 10);
};

watch(dialog, (newValue) => {
	if (newValue) {
		dialogAnimation.value = 'an1';
	}
});
</script>
<style scoped>
.result-card {
	container-type: inline-size;
}
.feedback-toggle {
	display: inline-flex;
	align-items: center;
	gap: 0.3rem;
	cursor: pointer;
}
.feedback-arrow {
	display: inline-block;
	transition: transform 220ms ease;
}
.feedback-toggle[aria-expanded='true'] .feedback-arrow {
	transform: rotate(90deg);
}
.feedback-panel {
	display: grid;
	grid-template-rows: 0fr;
	opacity: 0;
	transition:
		grid-template-rows 220ms ease,
		opacity 220ms ease;
}
.feedback-panel--open {
	grid-template-rows: 1fr;
	opacity: 1;
}
.feedback-panel-clip {
	min-height: 0;
	overflow: hidden;
}
@media (prefers-reduced-motion: reduce) {
	.feedback-arrow,
	.feedback-panel {
		transition: none;
	}
}
@media (min-width: 768px) {
	.result-card-header {
		min-height: 7.75rem;
	}
	@container (min-width: 25rem) {
		.result-card-header {
			min-height: 5.25rem;
		}
	}
}
.indicator-track {
	height: 10px;
	background: #d0e3f7;
	border-radius: 4px;
	overflow: hidden;
}
.indicator-fill {
	height: 100%;
	background: #5e9be1;
}
.indicator-label {
	color: #5e9be1;
}
.indicator-segment:nth-child(2) .indicator-label {
	color: #b87505;
}
.indicator-segment:nth-child(2) .indicator-track {
	background: #faecd7;
}
.indicator-segment:nth-child(2) .indicator-fill {
	background: #f5b145;
}
.indicator-segment:nth-child(3) .indicator-label {
	color: #217f6c;
}
.indicator-segment:nth-child(3) .indicator-track {
	background: #c8e6df;
}
.indicator-segment:nth-child(3) .indicator-fill {
	background: #289c84;
}
.indicator-segment:nth-child(4) .indicator-label {
	color: #8550b0;
}
.indicator-segment:nth-child(4) .indicator-track {
	background: #f0e0fd;
}
.indicator-segment:nth-child(4) .indicator-fill {
	background: #a26bcf;
}
.expandBtn {
	text-transform: none !important;
}

.buttonDetails {
	color: #0b579f !important;
}

.an1 {
	animation: animationup 0.5s ease 0s 1 normal forwards;
}

@keyframes animationup {
	0% {
		transform: scale(0.5);
	}

	100% {
		transform: scale(1);
	}
}

.an2 {
	animation: animationDown 0.5s ease 0s 1 normal forwards;
}

@keyframes animationDown {
	0% {
		transform: scale(1);
	}

	100% {
		transform: scale(0);
	}
}
</style>
