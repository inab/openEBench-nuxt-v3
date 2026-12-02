import { describe, expect, it } from 'vitest';
import { sortByName } from '~/utils/sortByName';

describe('sortByName', () => {
	it('sorts case-insensitively without mutating the source', () => {
		const source = [{ name: ' Zebra' }, { name: 'alpha' }, { name: 'Beta' }];
		expect(sortByName(source).map((item) => item.name)).toEqual(['alpha', 'Beta', ' Zebra']);
		expect(source.map((item) => item.name)).toEqual([' Zebra', 'alpha', 'Beta']);
	});
});
