<template>
	<div v-if="options.length" class="filter-options">
		<label
			v-for="option in visibleOptions"
			:key="option.value"
			class="filter-options__option"
			:class="{ 'filter-options__option--selected': selected.includes(option.value) }"
			:style="stripeStyle(option.count)"
		>
			<input
				type="checkbox"
				:checked="selected.includes(option.value)"
				@change="emit('toggle', option.value)"
			/>
			<span>{{ option.label }}</span>
			<span v-if="!loading && option.count !== null" class="filter-options__count">
				{{ option.count.toLocaleString() }}
			</span>
		</label>
		<nav
			v-if="expanded && pageCount > 1"
			class="filter-options__pagination"
			:aria-label="`${label} filter pages`"
		>
			<button
				type="button"
				:disabled="page === 1"
				:aria-label="`Previous ${label} options`"
				@click="requestedPage = page - 1"
			>
				Previous
			</button>
			<span class="filter-options__page">
				<input
					type="number"
					min="1"
					:max="pageCount"
					:value="page"
					:aria-label="`${label} page number`"
					@change="setPage"
				/>
				/ {{ pageCount }}
			</span>
			<button
				type="button"
				:disabled="page === pageCount"
				:aria-label="`Next ${label} options`"
				@click="requestedPage = page + 1"
			>
				Next
			</button>
		</nav>
		<button
			v-if="options.length > collapsedSize"
			type="button"
			class="filter-options__more"
			:aria-expanded="expanded"
			:aria-label="`${expanded ? 'Show less' : 'Show more'} ${label} options`"
			:title="expanded ? 'Show less' : 'Show more'"
			@click="toggleExpanded"
		>
			<UIcon
				:name="expanded ? 'i-mdi-chevron-double-up' : 'i-mdi-chevron-double-down'"
				aria-hidden="true"
			/>
		</button>
	</div>
	<p v-else-if="!loading" class="filter-options__empty">No options available.</p>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

interface FilterOption {
	value: string;
	label: string;
	count: number | null;
}

const props = defineProps<{
	label: string;
	options: FilterOption[];
	selected: string[];
	total: number;
	loading?: boolean;
}>();
const emit = defineEmits<{ toggle: [value: string] }>();
const collapsedSize = 5;
const pageSize = 20;
const expanded = ref(false);
const requestedPage = ref(1);
const pageCount = computed(() => Math.ceil(props.options.length / pageSize));
const page = computed(() => Math.min(requestedPage.value, Math.max(1, pageCount.value)));
const visibleOptions = computed(() =>
	expanded.value
		? props.options.slice((page.value - 1) * pageSize, page.value * pageSize)
		: props.options.slice(0, collapsedSize)
);
function stripeStyle(count: number | null) {
	if (props.loading || count === null) return {};
	const percent = props.total > 0 ? Math.min(100, Math.max(0, (count / props.total) * 100)) : 0;
	return { background: `linear-gradient(to left, #eaf1f7 ${percent}%, transparent ${percent}%)` };
}
function toggleExpanded() {
	expanded.value = !expanded.value;
	requestedPage.value = 1;
}
function setPage(event: Event) {
	const input = event.target;
	if (!(input instanceof HTMLInputElement)) return;
	const value = input.valueAsNumber;
	requestedPage.value = Number.isFinite(value)
		? Math.min(pageCount.value, Math.max(1, Math.trunc(value)))
		: page.value;
	input.value = String(page.value);
}
watch(
	() => props.selected.join('\0'),
	() => {
		requestedPage.value = 1;
	}
);
</script>

<style scoped>
.filter-options {
	margin: 0.4rem 0.3rem 0;
}
.filter-options__option {
	display: flex;
	align-items: center;
	gap: 0.35rem;
	min-height: 30px;
	padding: 0.2rem 0.25rem;
	color: #0b579f;
	font-size: 0.85rem;
}
.filter-options__option--selected {
	font-weight: 700;
}
.filter-options__option + .filter-options__option {
	margin-top: 4px;
}
.filter-options__option input {
	appearance: none;
	flex: none;
	width: 16px;
	height: 16px;
	margin: 0;
	border: 2px solid #777;
	border-radius: 1px;
	background: white;
	cursor: pointer;
}
.filter-options__option input:checked {
	border-color: #0b579f;
	background-color: #0b579f;
	background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='white' stroke-width='2' d='M3 8l3 3 7-7'/%3E%3C/svg%3E");
}
.filter-options__option input:focus-visible {
	outline: 2px solid #0b579f;
	outline-offset: 2px;
}
.filter-options__option span:nth-child(2) {
	flex: 1;
	overflow-wrap: anywhere;
}
.filter-options__count,
.filter-options__empty {
	color: #0b579f;
	font-size: 0.8rem;
}
.filter-options__pagination {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 0.5rem;
	margin-top: 0.5rem;
	color: #65717e;
	font-size: 0.8rem;
}
.filter-options__pagination button {
	color: #0b579f;
	text-decoration: underline;
}
.filter-options__pagination button:disabled {
	color: #89939d;
	text-decoration: none;
}
.filter-options__page {
	white-space: nowrap;
}
.filter-options__page input {
	width: 3.5rem;
	border: 1px solid #ccd5dd;
	border-radius: 0.25rem;
	padding: 0.15rem 0.25rem;
	text-align: center;
}
.filter-options__more {
	display: flex;
	align-items: center;
	margin: 0.45rem 0 0 auto;
	padding: 0.2rem 0.7rem;
	border-radius: 0.25rem;
	background: #f5f5f5;
	color: #65717e;
	font-size: 0.75rem;
}
.filter-options__more > * {
	width: 1.3rem;
	height: 0.85rem;
}
.filter-options__more:hover {
	background: #e8edf1;
}
</style>
