import { defineStore } from 'pinia';
import { useNuxtApp } from '#app';
import { pickToolDescription, pickToolName } from '@/utils/toolDescription';

export const FILTERS = [
	{ param: 'source', stat: 'source', label: 'Source' },
	{ param: 'type', stat: 'type', label: 'Type' },
	{ param: 'topic', stat: 'topics', label: 'Topics' },
	{ param: 'operation', stat: 'operations', label: 'Operations' },
	{ param: 'license', stat: 'license', label: 'License' },
	{ param: 'input_format', stat: 'input', label: 'Input data' },
	{ param: 'output_format', stat: 'output', label: 'Output data' },
	{ param: 'tags', stat: 'collection', label: 'Collection' },
] as const;

export const SEARCH_FIELDS = ['name', 'description', 'topics', 'operations'] as const;
export type FilterParam = (typeof FILTERS)[number]['param'];
export type ToolFilters = Record<FilterParam, string[]>;
export type SearchField = (typeof SEARCH_FIELDS)[number];
export interface ToolSearch {
	q: string;
	searchIn: SearchField[];
	filters: ToolFilters;
}

interface ToolTerm {
	term?: string;
	uri?: string;
}

interface ToolLicense {
	name?: string;
	url?: string;
}

interface ToolPublication {
	title?: string;
	year?: string | number;
	doi?: string;
	pmcid?: string;
	pmid?: string;
}

interface ApiTool {
	id: string;
	name?: string | string[];
	label?: string | string[];
	preferred_label?: string;
	preferred_description?: string;
	description?: string[];
	type?: string[];
	topics?: ToolTerm[];
	operations?: ToolTerm[];
	sources_labels?: Record<string, string>;
	publication?: ToolPublication[];
	license?: ToolLicense[];
	webpage?: string[];
	homepage?: string[];
	fairsoft?: Record<string, number>;
}

export interface ToolCard {
	id: string;
	name: string;
	label: string;
	description: string;
	type: string[];
	topics: ToolTerm[];
	operations: ToolTerm[];
	sourcesLabels: Record<string, string>;
	publications: ToolPublication[];
	license: ToolLicense[];
	webpage: string;
	fairsoft?: Record<string, number>;
}

type Stats = Record<string, Record<string, number>>;
interface SearchResponse {
	tools: ApiTool[];
	total_tools: number;
	stats: Stats;
}

function normalizeTool(tool: ApiTool): ToolCard {
	return {
		id: tool.id,
		name: Array.isArray(tool.name) ? tool.name[0] || '' : tool.name || '',
		label: pickToolName(tool),
		description: pickToolDescription(tool),
		type: tool.type || [],
		topics: tool.topics || [],
		operations: tool.operations || [],
		sourcesLabels: tool.sources_labels || {},
		publications: tool.publication || [],
		license: tool.license || [],
		webpage: tool.webpage?.[0] || tool.homepage?.[0] || '',
		fairsoft: tool.fairsoft,
	};
}

function queryFor(search: ToolSearch, page: number, withFilters: boolean) {
	const query: Record<string, string | number> = {
		page,
		q: search.q,
		searchIn: search.searchIn.join(','),
	};
	if (withFilters) {
		for (const { param } of FILTERS) {
			if (search.filters[param].length) query[param] = search.filters[param].join(',');
		}
	}
	return query;
}

export const useToolStore = defineStore('tool', {
	state: () => ({
		tools: [] as ToolCard[],
		stats: {} as Stats,
		totalTools: 0,
		page: 0,
		loading: false,
		loadingMore: false,
		error: '',
		requestId: 0,
		search: null as ToolSearch | null,
	}),
	getters: {
		Tools: (state) => state.tools,
		Loading: (state) => state.loading,
	},
	actions: {
		async fetchTools(search: ToolSearch) {
			const { $observatory } = useNuxtApp();
			const requestId = ++this.requestId;
			this.search = search;
			this.loading = true;
			this.loadingMore = false;
			this.error = '';
			this.tools = [];
			this.stats = {};
			this.totalTools = 0;
			this.page = 0;
			const filtered = FILTERS.some(({ param }) => search.filters[param].length > 0);
			const initial = !search.q && !filtered && search.searchIn.length === SEARCH_FIELDS.length;
			try {
				const request = (withFilters: boolean) =>
					$observatory<SearchResponse>(initial ? '/api/initial-search' : '/api/search', {
						method: 'GET',
						query: initial ? { page: 0 } : queryFor(search, 0, withFilters),
					});
				const [result, seed] = await Promise.all([
					request(true),
					filtered ? request(false) : Promise.resolve(null),
				]);
				if (requestId !== this.requestId) return;
				this.tools = result.tools.map(normalizeTool);
				this.totalTools = result.total_tools;
				this.stats = seed
					? Object.fromEntries(
							Object.entries(seed.stats).map(([group, values]) => [
								group,
								Object.fromEntries(
									Object.keys({ ...values, ...result.stats[group] }).map((key) => [
										key,
										result.stats[group]?.[key] ?? 0,
									])
								),
							])
						)
					: result.stats;
			} catch (error) {
				if (requestId !== this.requestId) return;
				console.error('Error fetching tools:', error);
				this.error = 'Unable to load tools. Please try again.';
			} finally {
				if (requestId === this.requestId) this.loading = false;
			}
		},
		async loadMore() {
			if (!this.search || this.loading || this.loadingMore || this.tools.length >= this.totalTools)
				return;
			const { $observatory } = useNuxtApp();
			const requestId = this.requestId;
			const search = this.search;
			const page = this.page + 1;
			const filtered = FILTERS.some(({ param }) => search.filters[param].length > 0);
			const initial = !search.q && !filtered && search.searchIn.length === SEARCH_FIELDS.length;
			this.loadingMore = true;
			this.error = '';
			try {
				const result = await $observatory<SearchResponse>(
					initial ? '/api/initial-search' : '/api/search',
					{
						method: 'GET',
						query: initial ? { page } : queryFor(search, page, true),
					}
				);
				if (requestId !== this.requestId) return;
				this.tools.push(...result.tools.map(normalizeTool));
				this.totalTools = result.total_tools;
				this.page = page;
			} catch (error) {
				if (requestId !== this.requestId) return;
				console.error('Error loading more tools:', error);
				this.error = 'Unable to load more tools. Please try again.';
			} finally {
				if (requestId === this.requestId) this.loadingMore = false;
			}
		},
	},
});
