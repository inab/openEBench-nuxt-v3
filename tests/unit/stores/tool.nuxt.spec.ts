// @vitest-environment node
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useToolStore, type ToolSearch } from '~~/stores/tool';

const { observatory } = vi.hoisted(() => ({ observatory: vi.fn() }));
vi.mock('#app', () => ({ useNuxtApp: () => ({ $observatory: observatory }) }));

function search(overrides: Partial<ToolSearch> = {}): ToolSearch {
	return {
		q: '',
		searchIn: ['name', 'description', 'topics', 'operations'],
		filters: {
			source: [],
			type: [],
			topic: [],
			operation: [],
			license: [],
			input_format: [],
			output_format: [],
			tags: [],
		},
		...overrides,
	};
}

function result(id: string, total: number, stats = { type: { cmd: 1, web: 1 } }) {
	return {
		tools: [{ id, name: id, preferred_label: `Label ${id}`, description: ['Description'] }],
		total_tools: total,
		stats,
	};
}

describe('tool search store', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		observatory.mockReset();
	});

	it('loads the landing page and appends the next page', async () => {
		observatory.mockResolvedValueOnce(result('one', 2)).mockResolvedValueOnce(result('two', 2));
		const store = useToolStore();
		await store.fetchTools(search());
		await store.loadMore();
		expect(store.tools.map((tool) => tool.label)).toEqual(['Label one', 'Label two']);
		expect(observatory).toHaveBeenNthCalledWith(2, '/api/initial-search', {
			method: 'GET',
			query: { page: 1 },
		});
	});

	it('keeps unfiltered facets while searching and paginates with filters', async () => {
		observatory
			.mockResolvedValueOnce(result('one', 2, { type: { cmd: 1 } }))
			.mockResolvedValueOnce(result('seed', 5))
			.mockResolvedValueOnce(result('two', 2));
		const store = useToolStore();
		const selected = search({ q: 'a & b', filters: { ...search().filters, type: ['cmd'] } });
		await store.fetchTools(selected);
		expect(store.stats.type).toEqual({ cmd: 1, web: 0 });
		await store.loadMore();
		expect(observatory).toHaveBeenNthCalledWith(3, '/api/search', {
			method: 'GET',
			query: { page: 1, q: 'a & b', searchIn: 'name,description,topics,operations', type: 'cmd' },
		});
	});

	it('sends multiple values together within each selected filter', async () => {
		observatory.mockResolvedValue(result('one', 1));
		const store = useToolStore();
		await store.fetchTools(
			search({
				filters: { ...search().filters, source: ['biotools', 'bioconda'], type: ['cmd'] },
			})
		);
		expect(observatory).toHaveBeenNthCalledWith(1, '/api/search', {
			method: 'GET',
			query: {
				page: 0,
				q: '',
				searchIn: 'name,description,topics,operations',
				source: 'biotools,bioconda',
				type: 'cmd',
			},
		});
	});

	it('ignores stale responses when searches overlap', async () => {
		let resolveFirst!: (value: ReturnType<typeof result>) => void;
		observatory
			.mockImplementationOnce(
				() =>
					new Promise((resolve) => {
						resolveFirst = resolve;
					})
			)
			.mockResolvedValueOnce(result('new', 1));
		const store = useToolStore();
		const first = store.fetchTools(search({ q: 'old' }));
		await store.fetchTools(search({ q: 'new' }));
		resolveFirst(result('old', 1));
		await first;
		expect(store.tools.map((tool) => tool.id)).toEqual(['new']);
		expect(store.loading).toBe(false);
	});

	it('does not append an old page after the search changes', async () => {
		let resolvePage!: (value: ReturnType<typeof result>) => void;
		observatory
			.mockResolvedValueOnce(result('old', 2))
			.mockImplementationOnce(
				() =>
					new Promise((resolve) => {
						resolvePage = resolve;
					})
			)
			.mockResolvedValueOnce(result('new', 1));
		const store = useToolStore();
		await store.fetchTools(search());
		const page = store.loadMore();
		await store.fetchTools(search({ q: 'new' }));
		resolvePage(result('old-page', 2));
		await page;
		expect(store.tools.map((tool) => tool.id)).toEqual(['new']);
		expect(store.loadingMore).toBe(false);
	});

	it('reports request failures instead of showing an empty success state', async () => {
		observatory.mockRejectedValueOnce(new Error('offline'));
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		const store = useToolStore();
		await store.fetchTools(search());
		expect(store.error).toContain('Unable to load tools');
		expect(store.loading).toBe(false);
		log.mockRestore();
	});
});
