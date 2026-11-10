type GraphqlRequest = (path: string, options: { method: 'POST'; body: string }) => Promise<unknown>;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

export async function fetchPublishedIds(
	parentId: string,
	type: 'event' | 'challenge',
	graphql: GraphqlRequest = useNuxtApp().$graphql
): Promise<string[]> {
	const query =
		type === 'event'
			? `query ($id: String!) {
				getBenchmarkingEvents(benchmarkingEventFilters: {community_id: $id}) { _id }
			}`
			: `query ($id: String!) {
				getBenchmarkingEvents(benchmarkingEventFilters: {id: $id}) { _id challenges { _id } }
			}`;
	const result = await graphql('/graphql', {
		method: 'POST',
		body: JSON.stringify({ query, variables: { id: parentId } }),
	});
	if (
		!isRecord(result) ||
		!isRecord(result.data) ||
		!Array.isArray(result.data.getBenchmarkingEvents)
	) {
		throw new Error(`Invalid published ${type} response`);
	}
	if (Array.isArray(result.errors) && result.errors.length > 0) {
		throw new Error(`Failed to load published ${type} identifiers`);
	}
	const events: unknown[] = result.data.getBenchmarkingEvents;
	const records: unknown[] =
		type === 'event'
			? events
			: events.flatMap((event) => {
					if (!isRecord(event) || !Array.isArray(event.challenges)) {
						throw new Error('Invalid published challenge response');
					}
					return event.challenges;
				});
	return records.map((record) => {
		if (!isRecord(record) || typeof record._id !== 'string') {
			throw new Error(`Invalid published ${type} identifier`);
		}
		return record._id;
	});
}
