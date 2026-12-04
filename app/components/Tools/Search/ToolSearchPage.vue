<template>
	<div class="tools-page">
		<section class="tools-search">
			<BreadcrumbsBar :breadcrumbs-array="breadcrumbs" />
			<div class="tools-search__inner">
				<h1>Explore Software in OpenEBench</h1>
				<form class="tools-search__form" @submit.prevent="submitSearch">
					<label class="visually-hidden" for="tool-search">Search tools</label>
					<svg class="tools-search__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
						<circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="3" />
						<path
							d="M15.5 15.5L21 21"
							stroke="currentColor"
							stroke-width="3"
							stroke-linecap="round"
						/>
					</svg>
					<div class="tools-search__input">
						<input
							id="tool-search"
							ref="searchInput"
							v-model="searchText"
							type="search"
							:placeholder="searchPlaceholder"
						/>
						<button
							v-if="searchText"
							type="button"
							class="tools-search__clear"
							aria-label="Clear search text"
							@click="clearSearch"
						>
							<UIcon name="i-mdi-close" aria-hidden="true" />
						</button>
					</div>
					<button type="submit" class="tools-search__submit">Search</button>
				</form>
				<div class="tools-search__options">
					<p class="tools-search__examples">
						Try:
						<button
							v-for="example in examples"
							:key="example"
							type="button"
							@click="searchText = example"
						>
							{{ example }}
						</button>
					</p>
					<details class="tools-search__fields">
						<summary>
							<UIcon name="i-mdi-chevron-down" class="tools-search__chevron" aria-hidden="true" />
							Search in
							<strong>{{
								selectedFields.length === SEARCH_FIELDS.length
									? 'all fields'
									: selectedFields.join(', ')
							}}</strong>
						</summary>
						<div class="tools-search__chips">
							<label
								v-for="field in SEARCH_FIELDS"
								:key="field"
								class="tools-search__chip"
								:class="{ 'tools-search__chip--selected': selectedFields.includes(field) }"
							>
								<input
									v-model="selectedFields"
									type="checkbox"
									class="visually-hidden"
									:value="field"
									:disabled="selectedFields.length === 1 && selectedFields.includes(field)"
								/>
								<UIcon
									v-if="selectedFields.includes(field)"
									name="i-mdi-check"
									aria-hidden="true"
								/>
								{{ field }}
							</label>
						</div>
					</details>
				</div>
			</div>
		</section>

		<div class="tools-results container-fluid">
			<aside class="tools-filters" aria-label="Filter tools">
				<div class="tools-filters__heading">
					<h2 class="visually-hidden">Filters</h2>
					<button type="button" :disabled="!hasFilters" @click="resetFilters">
						<UIcon name="i-mdi-restore" aria-hidden="true" />
						Reset filters
					</button>
				</div>
				<p v-if="hasFilters" class="tools-filters__active">
					Filter applied:
					<template v-for="(group, groupIndex) in activeFilters" :key="group.param">
						<span v-if="groupIndex" class="tools-filters__operator">{{ ' AND ' }}</span>
						<span v-if="group.values.length > 1" class="tools-filters__parenthesis">(</span>
						<template v-for="(value, valueIndex) in group.values" :key="value.value">
							<span v-if="valueIndex" class="tools-filters__operator tools-filters__operator--or">
								{{ ' OR ' }}
							</span>
							<span class="tools-filters__tag">{{ value.label }}</span>
						</template>
						<span v-if="group.values.length > 1" class="tools-filters__parenthesis">)</span>
					</template>
				</p>
				<details
					v-for="group in filterGroups"
					:key="`${group.param}-${Boolean(toolStore.error)}`"
					class="filter-group"
					:open="!toolStore.error && group.options.length > 0"
				>
					<summary>
						{{ group.label === 'Type' ? 'Type of tool' : group.label }}
						<UIcon name="i-mdi-chevron-down" class="filter-group__chevron" aria-hidden="true" />
					</summary>
					<FilterOptions
						:label="group.label"
						:options="group.options"
						:selected="search.filters[group.param]"
						:total="toolStore.totalTools"
						:loading="!searchStarted || toolStore.loading"
						@toggle="toggleFilter(group.param, $event)"
					/>
				</details>
			</aside>

			<main class="tools-list" aria-live="polite">
				<div v-if="!searchStarted || toolStore.loading" class="tools-list__loading" role="status">
					<span class="visually-hidden">Loading tools...</span>
					<USkeleton
						v-for="index in 3"
						:key="index"
						class="tools-list__skeleton"
						aria-hidden="true"
					/>
				</div>
				<template v-else>
					<div v-if="toolStore.error" class="tools-list__empty tools-list__error">
						<UIcon
							name="i-mdi-alert-circle-outline"
							class="tools-list__empty-icon"
							aria-hidden="true"
						/>
						<h2 role="alert">{{ toolStore.error }}</h2>
						<p>Please check your connection or contact support.</p>
						<UButton class="mt-3" @click="retry">Try again</UButton>
						<SupportContact area="Tools" class="tools-list__support mt-3" />
					</div>
					<div v-if="!toolStore.tools.length && !toolStore.error" class="tools-list__empty">
						<UIcon name="i-mdi-magnify-close" class="tools-list__empty-icon" aria-hidden="true" />
						<h2>No tools found</h2>
						<p>Try another search or adjust your filters.</p>
					</div>
					<template v-if="toolStore.tools.length">
						<ToolCard
							v-for="tool in toolStore.tools"
							:key="tool.id"
							:tool="tool"
							:search-query="route.path === '/tool/search' ? route.query : undefined"
						/>
						<p class="tools-list__count">
							Showing {{ toolStore.tools.length.toLocaleString() }} of
							{{ toolStore.totalTools.toLocaleString() }} tools
						</p>
						<button
							v-if="toolStore.tools.length < toolStore.totalTools"
							type="button"
							class="tools-list__load-more"
							:disabled="toolStore.loadingMore"
							@click="toolStore.loadMore()"
						>
							<span v-if="!toolStore.loadingMore" class="tools-list__arrows" aria-hidden="true">
								<span v-for="index in 3" :key="index" />
							</span>
							<UIcon v-else name="i-mdi-loading" class="tools-list__spinner" aria-hidden="true" />
							{{ toolStore.loadingMore ? 'Loading more tools...' : 'Show more tools' }}
						</button>
					</template>
				</template>
			</main>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import BreadcrumbsBar from '@/components/Common/BreadcrumbsBar.vue';
import SupportContact from '@/components/Common/SupportContact.vue';
import FilterOptions from './FilterOptions.vue';
import ToolCard from './Card/ToolCard.vue';
import { EDAMDict } from '@/static/dictionaries/EDAM';
import { getSoftwareTypeDescription } from '@/static/dictionaries/softwareTypes';
import {
	FILTERS,
	SEARCH_FIELDS,
	useToolStore,
	type FilterParam,
	type SearchField,
	type ToolFilters,
	type ToolSearch,
} from '~~/stores/tool';
import { useDashboard } from '~~/stores/dashboard';

const route = useRoute();
const router = useRouter();
const toolStore = useToolStore();
const dashboardStore = useDashboard();
const searchStarted = ref(false);
const searchText = ref('');
const searchInput = ref<HTMLInputElement | null>(null);
const searchPlaceholder = computed(() =>
	dashboardStore.ResourcesCount
		? `Search ${dashboardStore.ResourcesCount.toLocaleString()} tools...`
		: 'Search tools...'
);
const selectedFields = ref<SearchField[]>([...SEARCH_FIELDS]);
const examples = ['trimAl', 'cell barcode', 'differential protein abundance'];
const sourceLabels: Record<string, string> = {
	biotools: 'bio.tools',
	bioconda: 'Bioconda',
	bioconductor: 'Bioconductor',
	galaxy: 'GalaxyEU',
	toolshed: 'Toolshed',
	github: 'GitHub',
	sourceforge: 'Sourceforge',
	bitbucket: 'Bitbucket',
};

function queryValue(value: unknown) {
	return typeof value === 'string' ? value : '';
}

const search = computed<ToolSearch>(() => {
	const fields = queryValue(route.query.searchIn)
		.split(',')
		.filter((field): field is SearchField => SEARCH_FIELDS.includes(field as SearchField));
	const filters = Object.fromEntries(
		FILTERS.map(({ param }) => [param, queryValue(route.query[param]).split(',').filter(Boolean)])
	) as ToolFilters;
	return {
		q: queryValue(route.query.q),
		searchIn: fields.length ? fields : [...SEARCH_FIELDS],
		filters,
	};
});

const breadcrumbs = computed(() => [
	{
		label: 'Tools',
		route: route.path === '/tool/search' ? '/tool' : undefined,
		isActualRoute: route.path !== '/tool/search',
	},
	...(route.path === '/tool/search'
		? [{ label: search.value.q ? `Search: ${search.value.q}` : 'Search', isActualRoute: true }]
		: []),
]);

interface FilterOption {
	value: string;
	label: string;
	count: number | null;
}
interface FilterGroup {
	param: FilterParam;
	label: string;
	options: FilterOption[];
}

function filterLabel(param: FilterParam, value: string) {
	if (param === 'source') return sourceLabels[value] || value;
	if (param === 'type') return getSoftwareTypeDescription(value) || value;
	return EDAMDict(value) || value;
}

const filterGroups = computed<FilterGroup[]>(() =>
	FILTERS.map(({ param, stat, label }) => {
		const options = new Map<string, FilterOption>();
		for (const [key, count] of Object.entries(toolStore.stats[stat] || {})) {
			const edamLabel = EDAMDict(key);
			const value = param === 'input_format' || param === 'output_format' ? edamLabel || key : key;
			const optionLabel = filterLabel(param, key);
			const existing = options.get(value);
			if (!existing || existing.count === null || count > existing.count)
				options.set(value, { value, label: optionLabel, count });
		}
		for (const value of search.value.filters[param]) {
			if (!options.has(value))
				options.set(value, { value, label: filterLabel(param, value), count: null });
		}
		return {
			param,
			label,
			options: [...options.values()].sort(
				(a, b) =>
					Number(search.value.filters[param].includes(b.value)) -
						Number(search.value.filters[param].includes(a.value)) ||
					(b.count ?? -1) - (a.count ?? -1) ||
					a.label.localeCompare(b.label)
			),
		};
	})
);
const hasFilters = computed(() => FILTERS.some(({ param }) => search.value.filters[param].length));
const activeFilters = computed(() =>
	filterGroups.value
		.map((group) => ({
			param: group.param,
			values: search.value.filters[group.param].map((value) => ({
				value,
				label: group.options.find((option) => option.value === value)?.label || value,
			})),
		}))
		.filter((group) => group.values.length)
);

function routeQuery(current: ToolSearch) {
	const query: Record<string, string> = {};
	if (current.q) query.q = current.q;
	query.searchIn = current.searchIn.join(',');
	for (const { param } of FILTERS) {
		if (current.filters[param].length) query[param] = current.filters[param].join(',');
	}
	return query;
}
function emptyFilters(): ToolFilters {
	return {
		source: [],
		type: [],
		topic: [],
		operation: [],
		license: [],
		input_format: [],
		output_format: [],
		tags: [],
	};
}
function submitSearch() {
	void router.push({
		path: '/tool/search',
		query: routeQuery({
			q: searchText.value.trim(),
			searchIn: [...selectedFields.value],
			filters: emptyFilters(),
		}),
	});
}
function clearSearch() {
	searchText.value = '';
	searchInput.value?.focus();
	if (route.path !== '/tool' || search.value.q || hasFilters.value) void router.push('/tool');
}
function toggleFilter(param: FilterParam, value: string) {
	const values = search.value.filters[param];
	const filters = {
		...search.value.filters,
		[param]: values.includes(value) ? values.filter((item) => item !== value) : [...values, value],
	};
	void router.push({ path: '/tool/search', query: routeQuery({ ...search.value, filters }) });
}
function resetFilters() {
	const filters = emptyFilters();
	void router.push({ path: route.path, query: routeQuery({ ...search.value, filters }) });
}
function retry() {
	if (toolStore.tools.length) void toolStore.loadMore();
	else void toolStore.fetchTools(search.value);
}
function loadFromRoute() {
	searchText.value = search.value.q;
	selectedFields.value = [...search.value.searchIn];
	void toolStore.fetchTools(search.value);
	searchStarted.value = true;
}

watch(() => route.fullPath, loadFromRoute);
onMounted(() => {
	loadFromRoute();
	if (!dashboardStore.ResourcesCount) void dashboardStore.getResourcesCount();
});
</script>

<style scoped>
.tools-search {
	background: #396fba;
	color: white;
	min-height: 290px;
	padding: 1rem 1rem 2rem;
}
.tools-search :deep(.breadcrumbar) {
	padding: 0 0 2rem;
}
.tools-search :deep(.breadcrumbar .breadcrumbar__wrapper .breadcrumbar__wrapper__item a),
.tools-search :deep(.breadcrumbar span),
.tools-search :deep(.breadcrumbar__wrapper__item__group__separator) {
	color: white;
}
.tools-search__inner {
	max-width: 980px;
	margin: auto;
}
.tools-search h1 {
	text-align: center;
	font-size: 1.5rem;
	font-weight: 500;
	margin-bottom: 0.8rem;
}
.tools-search__form {
	display: flex;
	align-items: center;
	gap: 0.65rem;
}
.tools-search__icon {
	flex: none;
	width: 2.15rem;
	height: 2.15rem;
	color: white;
}
.tools-search__input {
	flex: 1;
	min-width: 0;
	position: relative;
}
.tools-search__input input {
	width: 100%;
	height: 48px;
	border-radius: 2rem;
	background: white;
	color: #222;
	padding: 0 2.75rem 0 1rem;
	box-shadow: 0 2px 6px rgb(0 0 0 / 15%);
}
.tools-search__input input::-webkit-search-cancel-button {
	appearance: none;
}
.tools-search__clear {
	position: absolute;
	right: 0.6rem;
	top: 50%;
	transform: translateY(-50%);
	display: grid;
	place-items: center;
	width: 2rem;
	height: 2rem;
	color: #586574;
	border-radius: 50%;
}
.tools-search__clear:hover {
	background: #eaf1f7;
}
.tools-search__clear:focus-visible {
	outline: 2px solid #0b579f;
}
.tools-search__submit {
	border: 2px solid white;
	border-radius: 2rem;
	height: 48px;
	padding: 0 1.25rem;
	font-weight: 600;
	text-transform: uppercase;
}
.tools-search__submit:hover {
	background: rgb(255 255 255 / 12%);
}
.tools-search__options {
	padding-left: 2.8rem;
}
.tools-search__examples,
.tools-search__fields {
	font-size: 0.75rem;
	margin-top: 0.4rem;
}
.tools-search__examples button {
	text-decoration: underline;
	font-weight: 700;
	margin-left: 0.3rem;
}
.tools-search__fields summary {
	display: flex;
	align-items: center;
	gap: 0.2rem;
	cursor: pointer;
	list-style: none;
}
.tools-search__fields summary::-webkit-details-marker {
	display: none;
}
.tools-search__chevron {
	width: 1rem;
	height: 1rem;
	transition: transform 0.2s ease;
}
.tools-search__fields[open] .tools-search__chevron {
	transform: rotate(180deg);
}
.tools-search__chips {
	display: flex;
	flex-wrap: wrap;
	gap: 0.4rem;
	margin-top: 0.5rem;
}
.tools-search__chip {
	display: inline-flex;
	align-items: center;
	gap: 0.25rem;
	border: 1px solid rgb(255 255 255 / 70%);
	border-radius: 1rem;
	padding: 0.3rem 0.65rem;
	cursor: pointer;
	text-transform: capitalize;
	font-size: 0.85rem;
}
.tools-search__chip--selected {
	border-color: white;
	background: rgb(255 255 255 / 15%);
}
.tools-search__chip:focus-within {
	outline: 2px solid white;
	outline-offset: 2px;
}
.tools-results {
	display: grid;
	grid-template-columns: 1fr;
	gap: 1.5rem;
	padding: 2.5rem 1.25rem;
}
.tools-filters__heading {
	border-top: 1px solid #e0e0e0;
	padding: 1rem 0.75rem;
}
.tools-filters__heading button {
	display: inline-flex;
	align-items: center;
	gap: 0.3rem;
	color: #777;
	font-size: 0.75rem;
	letter-spacing: 0.04em;
	text-transform: uppercase;
}
.tools-filters__heading button:disabled {
	color: #aaa;
}
.tools-filters__active {
	font-size: 0.8rem;
	color: #5a6875;
	margin-top: 0.75rem;
}
.tools-filters__tag {
	display: inline-block;
	background: #eaf1f7;
	border-radius: 1rem;
	color: #0b579f;
	padding: 0.2rem 0.4rem;
	margin: 0.2rem;
}
.tools-filters__operator {
	color: #0b579f;
	font-weight: 600;
	padding: 0 0.15rem;
}
.tools-filters__parenthesis {
	color: #65717e;
	font-size: 1.4rem;
	line-height: 1;
	vertical-align: middle;
}
.tools-filters__operator--or {
	color: #65717e;
}
.filter-group {
	border-top: 1px solid #e0e5e9;
	padding: 0 0 0.75rem;
}
.filter-group summary {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 1.25rem 0.75rem;
	cursor: pointer;
	list-style: none;
	font-size: 0.75rem;
	font-weight: 500;
	letter-spacing: 0.12em;
	text-transform: uppercase;
}
.filter-group summary::-webkit-details-marker {
	display: none;
}
.filter-group__chevron {
	width: 1.1rem;
	height: 1.1rem;
	color: #888;
}
.filter-group[open] .filter-group__chevron {
	transform: rotate(180deg);
}
.tools-list {
	display: flex;
	flex-direction: column;
	gap: 1rem;
	min-width: 0;
}
.tools-list__loading {
	display: grid;
	gap: 1rem;
}
.tools-list__skeleton {
	width: 100%;
	height: 12rem;
	border-radius: 0.6rem;
}
.tools-list__empty {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	min-height: 220px;
	padding: 2rem;
	border: 1px solid #dce3ea;
	border-radius: 0.6rem;
	background: #f8fafc;
	color: #65717e;
	text-align: center;
}
.tools-list__empty-icon {
	width: 2rem;
	height: 2rem;
	color: #0b579f;
	margin-bottom: 0.75rem;
}
.tools-list__empty h2 {
	color: #34495e;
	font-size: 1.1rem;
	font-weight: 600;
	margin: 0 0 0.4rem;
}
.tools-list__empty p {
	font-size: 0.9rem;
	margin: 0;
}
.tools-list__count {
	color: #65717e;
	font-size: 0.9rem;
	margin: 0;
}
.tools-list__support {
	width: min(100%, 24rem);
}
.tools-list__error :deep(.support-form) {
	text-align: left;
}
.tools-list__load-more {
	align-self: center;
	color: #0b579f;
	border-radius: 0.4rem;
	min-height: 48px;
	min-width: 180px;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.6rem;
	padding: 0.65rem 1rem;
	font-size: 0.85rem;
	font-weight: 600;
}
.tools-list__load-more:hover {
	background: #eaf1f7;
}
.tools-list__arrows {
	display: flex;
	flex-direction: column;
	align-items: center;
}
.tools-list__arrows > * {
	width: 7px;
	height: 7px;
	margin-top: -2px;
	border-right: 2px solid currentColor;
	border-bottom: 2px solid currentColor;
	transform: rotate(45deg);
}
.tools-list__arrows > :first-child {
	opacity: 0.65;
}
.tools-list__arrows > :nth-child(2) {
	opacity: 0.8;
}
.tools-list__load-more:hover .tools-list__arrows > *,
.tools-list__load-more:focus-visible .tools-list__arrows > * {
	animation: tool-arrow-wave 1.2s ease-in-out var(--arrow-delay, 0s) infinite;
}
.tools-list__arrows > :nth-child(2) {
	--arrow-delay: 0.15s;
}
.tools-list__arrows > :nth-child(3) {
	--arrow-delay: 0.3s;
}
@keyframes tool-arrow-wave {
	0%,
	60%,
	100% {
		transform: translateY(0) rotate(45deg);
	}
	30% {
		transform: translateY(3px) rotate(45deg);
	}
}
.tools-list__spinner {
	animation: tool-spinner 1s linear infinite;
}
@keyframes tool-spinner {
	to {
		transform: rotate(360deg);
	}
}
.tools-list__load-more:disabled {
	opacity: 0.6;
}
@media (min-width: 992px) {
	.tools-results {
		grid-template-columns: minmax(0, 6.5fr) minmax(0, 14fr) minmax(0, 3.5fr);
		gap: 0;
		padding: 2.5rem 0;
	}
	.tools-filters,
	.tools-list {
		padding: 0 12px;
	}
	.tools-filters {
		min-width: 0;
		width: 100%;
		max-width: 350px;
		justify-self: end;
	}
}
@media (max-width: 480px) {
	.tools-search__icon {
		width: 1.4rem;
		height: 1.4rem;
	}
	.tools-search__options {
		padding-left: 2rem;
	}
	.tools-search__submit {
		padding: 0 0.8rem;
	}
}
@media (prefers-reduced-motion: reduce) {
	.tools-list__arrows > *,
	.tools-search__chevron {
		transition: none;
	}
	.tools-list__load-more:hover .tools-list__arrows > *,
	.tools-list__load-more:focus-visible .tools-list__arrows > * {
		animation: none;
	}
}
</style>
