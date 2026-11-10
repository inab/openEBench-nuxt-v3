import { describe, expect, it, vi } from 'vitest';
import { fetchPublishedIds } from '~~/app/utils/dashboardPublishedIds';

describe('published dashboard identifiers', () => {
	it('extracts events and challenges using the appropriate parent filter', async () => {
		const graphql = vi
			.fn()
			.mockResolvedValueOnce({ data: { getBenchmarkingEvents: [{ _id: 'OEBE1' }] } })
			.mockResolvedValueOnce({
				data: { getBenchmarkingEvents: [{ _id: 'OEBE1', challenges: [{ _id: 'OEBX1' }] }] },
			});
		expect(await fetchPublishedIds('OEBC1', 'event', graphql)).toEqual(['OEBE1']);
		expect(await fetchPublishedIds('OEBE1', 'challenge', graphql)).toEqual(['OEBX1']);
		expect(JSON.parse(graphql.mock.calls[0]![1].body).query).toContain('community_id: $id');
		expect(JSON.parse(graphql.mock.calls[1]![1].body).query).toContain('id: $id');
	});

	it('rejects GraphQL errors and malformed data', async () => {
		const graphql = vi.fn().mockResolvedValueOnce({ errors: [{ message: 'unavailable' }] });
		await expect(fetchPublishedIds('OEBC1', 'event', graphql)).rejects.toThrow();
	});
});
