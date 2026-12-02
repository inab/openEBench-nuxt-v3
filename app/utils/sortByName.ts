export function sortByName<T extends { name?: string; acronym?: string }>(
	items: readonly T[]
): T[] {
	return [...items].sort((a, b) =>
		(a.name?.trim() || a.acronym?.trim() || '').localeCompare(
			b.name?.trim() || b.acronym?.trim() || '',
			undefined,
			{
				sensitivity: 'base',
				numeric: true,
			}
		)
	);
}
