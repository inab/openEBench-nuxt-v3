import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BreadcrumbsBar from '@/components/Common/BreadcrumbsBar.vue';

describe('dashboard breadcrumbs', () => {
	it('does not modify the supplied breadcrumbs when labels change', async () => {
		const crumbs = [{ label: 'Dashboard', route: '/dashboard' }, { label: 'Community' }];
		const wrapper = mount(BreadcrumbsBar, {
			props: { breadcrumbsArray: crumbs },
			global: { stubs: { UIcon: true, NuxtLink: { template: '<a><slot /></a>' } } },
		});
		expect(crumbs).toHaveLength(2);
		await wrapper.setProps({ breadcrumbsArray: [crumbs[0]!, { label: 'Community OEBC1' }] });
		expect(wrapper.text().match(/Home/g)).toHaveLength(1);
		expect(crumbs).toHaveLength(2);
	});
});
