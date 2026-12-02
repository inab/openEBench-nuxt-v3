import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import { nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import EvaluationStepper from '@/components/Observatory/evaluation/EvaluationStepper.vue';
import { useStepperStore } from '~~/stores/observatory/evaluation/index';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

describe('evaluator steps', () => {
	it('preserves source selection, back navigation, results and cancellation', async () => {
		const pinia = createTestingPinia({ createSpy: vi.fn, stubActions: false });
		const wrapper = mount(EvaluationStepper, {
			global: {
				plugins: [pinia],
				stubs: {
					UIcon: true,
					UButton: { template: '<button><slot /></button>' },
					UAlert: { props: ['description'], template: '<div>{{ description }}</div>' },
					GitHubInput: { template: '<div>GitHub input</div>' },
					MetadataFileInput: { template: '<div>File input</div>' },
					MetadataEdit: { template: '<div>Metadata editor</div>' },
					ResultsTabs: { template: '<div>Evaluation results</div>' },
				},
			},
		});
		const stepper = useStepperStore();
		const metadata = useMetadataStore();

		await wrapper.findAll('button')[1]!.trigger('click');
		expect(stepper.selectedSource).toBe('github');
		expect(wrapper.text()).toContain('GitHub input');

		stepper.goBack(1);
		await nextTick();
		await wrapper.findAll('button')[2]!.trigger('click');
		expect(stepper.selectedSource).toBe('metadata_file');
		expect(wrapper.text()).toContain('File input');

		stepper.completeStep(1);
		await nextTick();
		expect(wrapper.text()).toContain('Metadata has not loaded yet');
		metadata.loadedMetadata = true;
		await nextTick();
		expect(wrapper.text()).toContain('Metadata editor');

		stepper.completeStep(2);
		await nextTick();
		expect(wrapper.text()).toContain('Evaluation results');
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Back')!
			.trigger('click');
		expect(wrapper.text()).toContain('Metadata editor');

		stepper.completeStep(2);
		await nextTick();
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Cancel')!
			.trigger('click');
		expect(wrapper.text()).toContain('Software Observatory');
		expect(stepper.steps.map((step) => step.active)).toEqual([true, false, false, false]);
		wrapper.unmount();
	});

	it('scrolls to the latest opened step after transitions, respecting reduced motion', async () => {
		const pinia = createTestingPinia({ createSpy: vi.fn, stubActions: false });
		const wrapper = mount(EvaluationStepper, {
			attachTo: document.body,
			global: {
				plugins: [pinia],
				stubs: {
					transition: false,
					UIcon: true,
					UButton: { template: '<button><slot /></button>' },
					UAlert: true,
					GitHubInput: true,
					MetadataEdit: true,
					ResultsTabs: true,
				},
			},
		});
		const stepper = useStepperStore();
		const steps = wrapper.findAll('.step');
		const scrollSecond = vi.fn();
		const scrollResults = vi.fn();
		(steps[1]!.element as HTMLElement).scrollIntoView = scrollSecond;
		(steps[3]!.element as HTMLElement).scrollIntoView = scrollResults;

		expect(scrollSecond).not.toHaveBeenCalled();
		stepper.handleSourceSelected('github');
		await vi.waitFor(() =>
			expect(scrollSecond).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
		);

		vi.stubGlobal('matchMedia', () => ({ matches: true }));
		stepper.completeStep(1);
		await nextTick();
		stepper.completeStep(2);
		await vi.waitFor(() =>
			expect(scrollResults).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' })
		);
		expect(scrollSecond).toHaveBeenCalledOnce();
		wrapper.unmount();
		vi.unstubAllGlobals();
	});
});
