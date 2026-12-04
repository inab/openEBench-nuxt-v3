// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ReportToolData from '@/components/Tools/ToolEntry/ReportToolData.vue';

describe('tool data report', () => {
	it('creates a draft containing multiple issues and the tool identity', async () => {
		const wrapper = mount(ReportToolData, {
			props: { toolName: 'Example & tool', toolId: 'tool-123' },
			global: {
				stubs: {
					UButton: { template: '<button><slot /></button>' },
					UIcon: true,
					UModal: { props: ['open'], template: '<div v-if="open"><slot name="body" /></div>' },
				},
			},
		});
		await wrapper.get('button').trigger('click');
		expect(wrapper.find('a').exists()).toBe(false);
		expect(wrapper.text()).toContain('Fill in your name and affiliation');
		await wrapper.get('select').setValue('Documentation');
		await wrapper.get('textarea').setValue('   ');
		await wrapper.get('input[id$="-name"]').setValue('Alice');
		await wrapper.get('input[id$="-affiliation"]').setValue('Independent');
		expect(wrapper.find('a').exists()).toBe(false);
		await wrapper.get('textarea').setValue('Wrong URL & text');
		await wrapper
			.findAll('button')
			.find((button) => button.text() === 'Add another item')!
			.trigger('click');
		expect(wrapper.find('a').exists()).toBe(false);
		await wrapper.findAll('select')[1]!.setValue('Licensing');
		await wrapper.findAll('textarea')[1]!.setValue('Wrong license');
		const href = wrapper.get('a').attributes('href')!;
		expect(href.startsWith('mailto:openebench-support@bsc.es?')).toBe(true);
		const params = new URLSearchParams(href.split('?')[1]);
		expect(params.get('subject')).toBe('Question about tool data for Example & tool');
		expect(params.get('body')).toContain('My name is Alice. My affiliation is Independent.');
		expect(params.get('body')).toContain('Tool ID: tool-123');
		expect(params.get('body')).toContain('Item 1: Documentation\nWrong URL & text');
		expect(params.get('body')).toContain('Item 2: Licensing\nWrong license');
		await wrapper.get('input[name="website"]').setValue('bot');
		expect(wrapper.find('a').exists()).toBe(false);
		await wrapper.get('input[name="website"]').setValue('');
		await wrapper.get('[aria-label="Remove item 1"]').trigger('click');
		expect(
			new URLSearchParams(wrapper.get('a').attributes('href')!.split('?')[1]).get('body')
		).not.toContain('Wrong URL');
	});
});
