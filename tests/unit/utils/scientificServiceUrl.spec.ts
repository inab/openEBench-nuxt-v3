import { describe, expect, it } from 'vitest';
import { scientificServiceUrl } from '~~/shared/utils/scientificServiceUrl';

describe('scientific service URLs', () => {
	it.each([
		'https://example.org/api/scientific',
		'https://example.org/api/scientific/',
		'https://example.org/api/scientific///',
	])('joins staged and query paths to %s', (base) => {
		expect(scientificServiceUrl(base, 'staged/Community/OEBC1')).toBe(
			'https://example.org/api/scientific/staged/Community/OEBC1'
		);
		expect(scientificServiceUrl(base, '/query/privileges')).toBe(
			'https://example.org/api/scientific/query/privileges'
		);
	});
});
