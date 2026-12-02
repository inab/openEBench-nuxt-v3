import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import { describe, expect, it, vi } from 'vitest';
import FAIRresults from '@/components/Observatory/evaluation/Results/FAIRresults.vue';
import IndicatorsTable from '@/components/Observatory/evaluation/Results/IndicatorsTable.vue';

describe('FAIR results', () => {
	it('shows scores, feedback and a detailed indicators action', () => {
		const pinia = createTestingPinia({
			createSpy: vi.fn,
			initialState: {
				result: {
					fAIRIndicatorsTool: { F: 0.8, F1: 1, F2: 0.5, F3: 0 },
					fAIRIndicatorsFeedback: {
						F: { strengths: ['Clear identity'], improvements: ['Add metadata'] },
					},
				},
			},
		});
		const wrapper = mount(FAIRresults, {
			global: {
				plugins: [pinia],
				stubs: {
					UCard: { template: '<div><slot /></div>' },
					UButton: { template: '<button><slot /></button>' },
					IndicatorsTable: true,
				},
			},
		});
		expect(wrapper.text()).toContain('Findability');
		expect(wrapper.text()).toContain('0.80');
		expect(wrapper.text()).toContain('Clear identity');
		expect(wrapper.text()).toContain('Add metadata');
		expect(wrapper.text()).toContain('Detailed results');
	});

	it('shows an evaluation error instead of indefinite loading', () => {
		const pinia = createTestingPinia({
			createSpy: vi.fn,
			initialState: { result: { evaluationError: 'Evaluation failed' } },
		});
		const wrapper = mount(FAIRresults, {
			global: {
				plugins: [pinia],
				stubs: { UAlert: { props: ['description'], template: '<div>{{ description }}</div>' } },
			},
		});
		expect(wrapper.text()).toContain('Evaluation failed');
	});

	it('opens and closes feedback sections independently', async () => {
		const pinia = createTestingPinia({
			createSpy: vi.fn,
			initialState: {
				result: {
					fAIRIndicatorsTool: { F: 0.8 },
					fAIRIndicatorsFeedback: {
						F: { strengths: ['Clear identity'], improvements: ['Add metadata'] },
						I: { strengths: ['Integrates well'] },
					},
				},
			},
		});
		const wrapper = mount(FAIRresults, {
			global: {
				plugins: [pinia],
				stubs: { UCard: { template: '<div><slot /></div>' }, UButton: true },
			},
		});
		const buttons = wrapper.findAll('button.feedback-toggle');
		const strengths = buttons[0]!;
		const improvements = buttons[1]!;
		const otherStrengths = buttons[2]!;
		const panel = wrapper.get(`#${strengths.attributes('aria-controls')}`);
		expect(new Set(buttons.map((button) => button.attributes('aria-controls'))).size).toBe(3);
		expect(panel.attributes('inert')).toBeDefined();
		expect(strengths.attributes('aria-expanded')).toBe('false');
		await strengths.trigger('click');
		await improvements.trigger('click');
		expect(strengths.attributes('aria-expanded')).toBe('true');
		expect(improvements.attributes('aria-expanded')).toBe('true');
		expect(otherStrengths.attributes('aria-expanded')).toBe('false');
		expect(panel.attributes('inert')).toBeUndefined();
		await strengths.trigger('click');
		expect(panel.attributes('aria-hidden')).toBe('true');
		expect(improvements.attributes('aria-expanded')).toBe('true');
	});

	it('highlights main indicators across FAIR dimensions, not their sub-indicators', () => {
		const pinia = createTestingPinia({ createSpy: vi.fn });
		const wrapper = mount(IndicatorsTable, {
			props: {
				indicators: [
					{ id: 'I1', name: 'Main', avatar: 'I1' },
					{ id: 'I1.1', name: 'Sub', avatar: 'I1.1' },
				],
				idsMainIndicators: ['I1', 'I2', 'I3'],
			},
			global: {
				plugins: [pinia],
				stubs: {
					UTable: {
						props: ['data'],
						template:
							'<div><div v-for="item in data" :key="item.id"><slot name="indicator-cell" :row="{ original: item }" /></div></div>',
					},
				},
			},
		});
		const labels = wrapper.findAll('span');
		expect(labels[0]?.classes()).toContain('text-primaryOeb-500');
		expect(labels[1]?.classes()).not.toContain('text-primaryOeb-500');
	});
});
