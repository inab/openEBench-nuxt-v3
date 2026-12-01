import { describe, expect, it } from 'vitest';
import { useRouter } from '#app';

describe('custom and generated routes', () => {
	it('resolves benchmarking routes by path and by their existing names', () => {
		const router = useRouter();
		const cases = [
			['/benchmarking/OEBC1', 'benchmarking-community', { community: 'OEBC1' }],
			[
				'/benchmarking/OEBC1/OEBX1',
				'benchmarking-community-challenge',
				{ community: 'OEBC1', challenge: 'OEBX1' },
			],
			[
				'/benchmarking/OEBC1/OEBX1/participants',
				'benchmarking-community-challenge-participants',
				{ community: 'OEBC1', id: 'OEBX1' },
			],
			['/benchmarking/community', 'benchmarking-community', { community: 'community' }],
		] as const;

		for (const [path, name, params] of cases) {
			const route = router.resolve(path);
			expect(route.name).toBe(name);
			expect(route.params).toEqual(params);
			expect(router.resolve({ name, params }).path).toBe(path);
		}
	});

	it('keeps dashboard routes and authentication metadata', () => {
		const router = useRouter();
		const cases = [
			['/dashboard/contacts', 'dashboard-contacts'],
			['/dashboard/contacts/add', 'dashboard-contacts-add'],
			['/dashboard/metrics', 'dashboard-metrics'],
			['/dashboard/metrics/M1', 'dashboard-metrics-id'],
			['/dashboard/users', 'dashboard-users'],
			['/dashboard/communications', 'dashboard-communications'],
			['/dashboard/submission', 'dashboard-submission'],
			['/dashboard/submission-list', 'dashboard-submission-list'],
		] as const;

		for (const [path, name] of cases) {
			expect(router.resolve(path).name).toBe(name);
		}
		expect(router.resolve('/dashboard/metrics/M1').params).toEqual({ id: 'M1' });
		expect(router.resolve('/dashboard/submission').meta.middleware).toBe('require-auth');
	});
});
