import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import SubmissionList from '@/components/Dashboard/submissions/SubmissionList.vue';
import CustomModal from '@/components/Common/CustomModal.vue';

describe('submission edit modal', () => {
	it('closes without applying cancelled changes and can be reopened', async () => {
		const wrapper = mount(SubmissionList, {
			global: {
				stubs: {
					CustomModal: {
						props: ['isOpen'],
						template: '<div v-if="isOpen"><slot name="header" /><slot name="content" /></div>',
					},
					UForm: { template: '<form><slot /></form>' },
					UButton: { template: '<button><slot /></button>' },
					UInput: true,
					USelect: true,
					Multiselect: true,
				},
			},
		});

		await wrapper.findAll('.submission-btn')[0].trigger('click');
		await wrapper.get('#title').setValue('Unsaved title');
		await wrapper.get('[aria-label="Close modal"]').trigger('click');
		expect(wrapper.find('#title').exists()).toBe(false);
		expect(wrapper.text()).toContain('Submission to participate at Community OEB002');
		expect(wrapper.text()).not.toContain('Unsaved title');

		await wrapper.findAll('.submission-btn')[0].trigger('click');
		expect((wrapper.get('#title').element as HTMLInputElement).value).toBe(
			'Submission to participate at Community OEB002'
		);
		await wrapper.findComponent(CustomModal).vm.$emit('modal-close');
		await wrapper.vm.$nextTick();
		expect(wrapper.find('#title').exists()).toBe(false);
	});
});
