import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import NoDataAvailableCard from '@/layouts/noDataAvailableCard.vue';

describe('data loading support form', () => {
	it('is hidden on empty states and opens for loading errors', async () => {
		const wrapper = mount(NoDataAvailableCard, {
			props: { description: 'No data available' },
			global: { stubs: { UButton: { template: '<button><slot /></button>' } } },
		});

		expect(wrapper.text()).not.toContain('Contact support');
		await wrapper.setProps({ contactSupport: true });
		await wrapper.get('button').trigger('click');
		expect(wrapper.text()).toContain('does not send it automatically');
		expect((wrapper.get('input[id$="-subject"]').element as HTMLInputElement).value).toBe(
			'OpenEBench data loading issue'
		);
		expect((wrapper.get('input[id$="-subject"]').element as HTMLInputElement).disabled).toBe(true);
		expect(wrapper.text()).toContain('Fill in all required fields');
		expect(wrapper.find('a').exists()).toBe(false);
		await wrapper.get('input[id$="-name"]').setValue(' Alice ');
		await wrapper.get('input[id$="-affiliation"]').setValue(' BSC & partners ');
		await wrapper.get('textarea').setValue('   ');
		expect(wrapper.find('a').exists()).toBe(false);
		await wrapper.get('textarea').setValue('First line\nSecond & third');
		const link = wrapper.get('a').attributes('href');
		expect(link).toBe(
			'mailto:openebench-support@bsc.es?subject=OpenEBench%20data%20loading%20issue&body=My%20name%20is%20Alice.%20My%20affiliation%20is%20BSC%20%26%20partners.%0A%0AFirst%20line%0ASecond%20%26%20third'
		);
		await wrapper.get('input[name="website"]').setValue('bot');
		expect(wrapper.find('a').exists()).toBe(false);
		await wrapper.get('input[name="website"]').setValue('');
		expect(wrapper.find('a').exists()).toBe(true);
		await wrapper.get('button').trigger('click');
		expect(wrapper.find('form').exists()).toBe(false);
	});
});
