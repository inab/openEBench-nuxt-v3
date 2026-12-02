import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useUser } from '~~/stores/user';
import * as publishedIdsModule from '~~/app/utils/dashboardPublishedIds';

describe('dashboard event and challenge loading', () => {
	let publishedIds: Mock<typeof publishedIdsModule.fetchPublishedIds>;

	beforeEach(() => {
		setActivePinia(createPinia());
		publishedIds = vi.spyOn(publishedIdsModule, 'fetchPublishedIds').mockResolvedValue([]);
	});

	it('merges published identifiers with staged records without duplicating them', async () => {
		publishedIds.mockResolvedValueOnce(['OEBE1', 'OEBE2']).mockResolvedValueOnce(['OEBX1']);
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce(
				new Response(JSON.stringify([{ _id: 'OEBE1', community_id: 'OEBC1' }]))
			)
			.mockResolvedValueOnce(
				new Response(JSON.stringify({ _id: 'OEBE2', community_id: 'OEBC1', name: 'Published' }))
			)
			.mockResolvedValueOnce(new Response('[]'))
			.mockResolvedValueOnce(
				new Response(JSON.stringify({ _id: 'OEBX1', benchmarking_event_id: 'OEBE1' }))
			);
		vi.stubGlobal('fetch', fetchMock);
		const store = useUser();

		expect((await store.fetchCommunitiesEvents('token', 'OEBC1')).map((item) => item._id)).toEqual([
			'OEBE1',
			'OEBE2',
		]);
		expect(
			(await store.fetchCommunitiesChallenge('token', 'OEBE1')).map((item) => item._id)
		).toEqual(['OEBX1']);
		const base = useRuntimeConfig().public.SCIENTIFIC_SERVICE_URL.replace(/\/+$/, '');
		expect(fetchMock.mock.calls[1]?.[0]).toBe(`${base}/staged/BenchmarkingEvent/OEBE2`);
		expect(fetchMock.mock.calls[3]?.[0]).toBe(`${base}/staged/Challenge/OEBX1`);
	});

	it('reports failure when a published record cannot be loaded from staged data', async () => {
		publishedIds.mockResolvedValue(['OEBE1']);
		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValueOnce(new Response('[]'))
				.mockResolvedValueOnce(new Response('', { status: 403 }))
		);
		await expect(useUser().fetchCommunitiesEvents('token', 'OEBC1')).rejects.toThrow('HTTP 403');
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('keeps string identifiers and filters events and challenges by their parent', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce(
				new Response(
					JSON.stringify([
						{ _id: 'OEBE1', community_id: 'OEBC1', name: 'Event' },
						{ _id: 'OEBE2', community_id: 'OEBC2' },
					]),
					{ status: 200 }
				)
			)
			.mockResolvedValueOnce(
				new Response(
					JSON.stringify([
						{ _id: 'OEBCH1', benchmarking_event_id: 'OEBE1', name: 'Challenge' },
						{ _id: 'OEBCH2', benchmarking_event_id: 'OEBE2' },
					]),
					{ status: 200 }
				)
			);
		vi.stubGlobal('fetch', fetchMock);
		const store = useUser();

		expect((await store.fetchCommunitiesEvents('token', 'OEBC1')).map((item) => item._id)).toEqual([
			'OEBE1',
		]);
		expect(
			(await store.fetchCommunitiesChallenge('token', 'OEBE1')).map((item) => item._id)
		).toEqual(['OEBCH1']);
	});

	it('reports HTTP and malformed response errors instead of showing an empty list', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce(new Response('unavailable', { status: 503 }))
			.mockResolvedValueOnce(new Response('{}', { status: 200 }));
		vi.stubGlobal('fetch', fetchMock);
		const store = useUser();

		await expect(store.fetchCommunitiesEvents('token', 'OEBC1')).rejects.toThrow('HTTP 503');
		await expect(store.fetchCommunitiesChallenge('token', 'OEBE1')).rejects.toThrow(
			'expected an array'
		);
	});
});
