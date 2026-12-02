import { describe, expect, it } from 'vitest';
import { useRouter } from '#app';

describe('project challenge routes', () => {
	it('resolves challenges and participants without a query flag', () => {
		const router = useRouter();
		expect(router.resolve('/projects/OEBC1/OEBX1').name).toBe('projects-community-challenge');
		expect(router.resolve('/projects/OEBC1/OEBX1/participants').name).toBe(
			'projects-community-challenge-participants'
		);
	});
});
