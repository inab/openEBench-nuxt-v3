// @vitest-environment node
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useToolEntryStore } from '~~/stores/tool_entry';

const { observatory } = vi.hoisted(() => ({ observatory: vi.fn() }));
vi.mock('#app/nuxt', () => ({ useNuxtApp: () => ({ $observatory: observatory }) }));

describe('tool entry resolution', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		observatory.mockReset();
	});

	it('treats a missing legacy name as not found but propagates service failures', async () => {
		const store = useToolEntryStore();
		observatory.mockRejectedValueOnce({ response: { status: 404 } });
		await expect(store.resolveToolId({ name: 'missing' })).resolves.toBeNull();

		const error = { response: { status: 503 } };
		observatory.mockRejectedValueOnce(error);
		await expect(store.resolveToolId({ name: 'missing' })).rejects.toBe(error);
	});
});
