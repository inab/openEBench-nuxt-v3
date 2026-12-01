// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EntryIntro from '@/components/Tools/ToolEntry/EntryIntro.vue';
import ToolBrief from '@/components/Tools/ToolEntry/ToolBrief.vue';

describe('tool entry', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('renders markdown while removing unsafe HTML from descriptions', () => {
		const wrapper = mount(EntryIntro, {
			props: {
				name: 'Example',
				description: '**Safe** <img src="x" onerror="alert(1)">',
				type: [],
				version: [],
				webpage: '',
				sourcesLabels: {},
			},
			global: { stubs: { UCard: { template: '<div><slot /></div>' } } },
		});

		const description = wrapper.get('.entry-intro__description');
		expect(description.find('strong').text()).toBe('Safe');
		expect(description.get('img').attributes('onerror')).toBeUndefined();
	});

	it('shows the normalized homepage with its icon and opens it', async () => {
		const open = vi.spyOn(window, 'open').mockImplementation(() => null);
		const wrapper = mount(ToolBrief, {
			props: {
				name: 'Example',
				type: [],
				version: [],
				webpage: 'https://example.org',
				sourcesLabels: {},
			},
			global: {
				stubs: {
					UIcon: { props: ['name'], template: '<span :data-icon="name" />' },
					UTooltip: { template: '<div><slot /></div>' },
				},
			},
		});

		expect(wrapper.get('[data-icon="i-mdi-web"]').exists()).toBe(true);
		await wrapper.get('button').trigger('click');
		expect(open).toHaveBeenCalledWith('https://example.org', '_blank');

		await wrapper.setProps({ webpage: '' });
		expect(wrapper.find('button').exists()).toBe(false);
	});
});
