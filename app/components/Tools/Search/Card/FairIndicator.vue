<template>
	<div
		class="fair-indicator"
		:class="{ 'fair-indicator--open': open }"
		@mouseenter="hovered = true"
		@mouseleave="hovered = false"
	>
		<button
			type="button"
			class="fair-indicator__trigger"
			:aria-label="`FAIRsoft scores for ${name}`"
			:aria-expanded="open"
			:aria-controls="panelId"
			@focus="onFocus"
			@blur="onBlur"
			@click="pinned = !pinned"
			@keydown.esc="close"
		>
			<span v-for="dimension in FAIR_DIMENSIONS" :key="dimension.id" class="fair-indicator__row">
				<span>{{ dimension.id }}</span>
				<span class="fair-indicator__dot" :style="{ backgroundColor: color(dimension.id) }" />
			</span>
		</button>
		<div :id="panelId" class="fair-indicator__panel" :aria-hidden="!open">
			<div v-for="dimension in FAIR_DIMENSIONS" :key="dimension.id" class="fair-indicator__detail">
				<span>{{ dimension.title }}</span>
				<span
					class="fair-indicator__score"
					:style="{ backgroundColor: color(dimension.id) }"
					:aria-label="
						percent(dimension.id) === null ? 'Not available' : `${percent(dimension.id)} out of 100`
					"
				>
					{{ percent(dimension.id) ?? 'N/A' }}
				</span>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import {
	FAIR_DIMENSIONS,
	getRawScore,
	scoreColor,
	toPercent,
	type FairSoft,
} from '@/utils/fairsoft';

const props = defineProps<{ fairsoft: FairSoft; name: string }>();
const panelId = useId();
const hovered = ref(false);
const focused = ref(false);
const pinned = ref(false);
const open = computed(() => hovered.value || focused.value || pinned.value);
const percent = (id: string) => toPercent(getRawScore(props.fairsoft, id));
const color = (id: string) => scoreColor(getRawScore(props.fairsoft, id));

function onFocus(event: FocusEvent) {
	focused.value = event.target instanceof HTMLElement && event.target.matches(':focus-visible');
}
function onBlur() {
	focused.value = false;
	pinned.value = false;
}
function close() {
	hovered.value = false;
	focused.value = false;
	pinned.value = false;
}
</script>

<style scoped>
.fair-indicator {
	position: relative;
	flex: none;
	z-index: 1;
}
.fair-indicator:hover,
.fair-indicator:focus-within {
	z-index: 2;
}
.fair-indicator__trigger,
.fair-indicator__panel {
	display: grid;
	grid-template-rows: repeat(4, minmax(0, 1fr));
	gap: 0.35rem;
	height: 120px;
	border: 1px solid #dce3ea;
	border-left: 0;
	border-radius: 0 0.6rem 0.6rem 0;
	background: white;
	box-shadow: 0 2px 6px rgb(0 0 0 / 8%);
}
.fair-indicator__trigger {
	padding: 0.55rem;
	transition: opacity 0.15s ease;
}
.fair-indicator--open .fair-indicator__trigger {
	opacity: 0;
}
.fair-indicator__row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.4rem;
	color: #343a40;
	font-size: 0.7rem;
	font-weight: 700;
}
.fair-indicator__dot {
	width: 1rem;
	height: 1rem;
	border-radius: 50%;
	box-shadow: inset 0 0 0 1px rgb(0 0 0 / 12%);
}
.fair-indicator__panel {
	position: absolute;
	top: 0;
	left: 0;
	width: 11rem;
	padding: 0.55rem 0.7rem;
	pointer-events: none;
	visibility: hidden;
	clip-path: inset(0 100% 0 0);
	transition:
		clip-path 0.2s ease,
		visibility 0s linear 0.2s;
}
.fair-indicator--open .fair-indicator__panel {
	visibility: visible;
	clip-path: inset(0);
	pointer-events: auto;
	transition: clip-path 0.2s ease;
}
.fair-indicator:focus-within .fair-indicator__panel {
	outline: 2px solid #0b579f;
	outline-offset: 2px;
}
.fair-indicator__detail {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 0.5rem;
	font-size: 0.75rem;
}
.fair-indicator__score {
	min-width: 2.5rem;
	padding: 0.1rem 0.35rem;
	border-radius: 1rem;
	color: white;
	font-weight: 700;
	text-align: center;
	text-shadow: 0 1px 2px rgb(0 0 0 / 70%);
}
@media (max-width: 1220px) {
	.fair-indicator__panel {
		left: auto;
		right: 0;
		border-left: 1px solid #dce3ea;
		border-radius: 0.6rem;
		clip-path: inset(0 0 0 100%);
	}
	.fair-indicator--open .fair-indicator__panel {
		clip-path: inset(0);
	}
}
@media (prefers-reduced-motion: reduce) {
	.fair-indicator__trigger,
	.fair-indicator__panel {
		transition: none;
	}
}
</style>
