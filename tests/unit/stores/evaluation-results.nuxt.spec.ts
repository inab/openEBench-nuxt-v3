// @vitest-environment node
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';
import { useResultStore } from '~~/stores/observatory/evaluation/results';

const { observatory } = vi.hoisted(() => ({ observatory: vi.fn() }));
vi.mock('nuxt/app', () => ({ useNuxtApp: () => ({ $observatory: observatory }) }));

describe('evaluation results and exports', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		observatory.mockReset();
	});

	it('stores evaluation feedback and clears old results on failure', async () => {
		const store = useResultStore();
		observatory.mockResolvedValueOnce({
			result: { F: 0.8 },
			logs: { F1: [] },
			feedback: { F: { strengths: ['Found'] } },
		});
		await store.evaluateToolByMetadata({});
		expect(store.fAIRIndicatorsFeedback.F.strengths).toEqual(['Found']);

		observatory.mockRejectedValueOnce(new Error('offline'));
		await store.evaluateToolByMetadata({});
		expect(store.fAIRIndicatorsTool).toBeNull();
		expect(store.fAIRIndicatorsFeedback).toBeNull();
		expect(store.evaluationError).toContain('could not be completed');
		expect(store.loadingEvaluation).toBe(false);
	});

	it('reports an empty evaluation response instead of loading indefinitely', async () => {
		const store = useResultStore();
		observatory.mockResolvedValueOnce({ result: {}, logs: {} });
		await store.evaluateToolByMetadata({});
		expect(store.fAIRIndicatorsTool).toBeNull();
		expect(store.evaluationError).toContain('could not be completed');
	});

	it('clears stale exports and reports failures independently', async () => {
		const store = useMetadataStore();
		store.toolMetadataJSONLD = { old: true };
		store.toolMetadataCFF = 'old citation';
		observatory.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce('');
		await store.transformToJSONLD();
		await store.transformToCFF();
		expect(store.toolMetadataJSONLD).toEqual({});
		expect(store.jsonldError).toContain('could not be generated');
		expect(store.toolMetadataCFF).toBe('');
		expect(store.cffError).toContain('at least one author');

		observatory.mockResolvedValueOnce('cff-version: 1.2.0\n');
		await store.transformToCFF();
		expect(store.cffError).toBe('');
		expect(store.toolMetadataCFF).toBe('cff-version: 1.2.0\n');
	});

	it('rejects an empty JSON-LD response instead of enabling export', async () => {
		const store = useMetadataStore();
		observatory.mockResolvedValueOnce({});
		await store.transformToJSONLD();
		expect(store.jsonldError).toContain('could not be generated');
		expect(store.toolMetadataJSONLD).toEqual({});
	});
});
