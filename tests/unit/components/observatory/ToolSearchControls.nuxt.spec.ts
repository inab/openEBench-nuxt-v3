// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import FilterOptions from '@/components/Tools/Search/FilterOptions.vue';
import FairIndicator from '@/components/Tools/Search/Card/FairIndicator.vue';
import ToolCard from '@/components/Tools/Search/Card/ToolCard.vue';

vi.mock('#app/components/nuxt-link', async (importOriginal) => ({
	...(await importOriginal<typeof import('#app/components/nuxt-link')>()),
	default: { name: 'NuxtLink', props: ['to'], template: '<a><slot /></a>' },
}));

describe('tool search controls', () => {
	it('shows more filter options before paginating long lists', async () => {
		const options = Array.from({ length: 45 }, (_, index) => ({
			value: `value-${index}`,
			label: `Option ${index}`,
			count: index,
		}));
		const wrapper = mount(FilterOptions, {
			props: { label: 'Topics', options, selected: ['value-21'], total: 100 },
			global: { stubs: ['UIcon'] },
		});
		expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(5);
		expect(wrapper.find('nav').exists()).toBe(false);
		await wrapper.get('button[aria-expanded="false"]').trigger('click');
		expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(20);
		await wrapper.get('[aria-label="Next Topics options"]').trigger('click');
		expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(20);
		expect((wrapper.findAll('input[type="checkbox"]')[1].element as HTMLInputElement).checked).toBe(
			true
		);
		await wrapper.findAll('input[type="checkbox"]')[0].setValue(true);
		expect(wrapper.emitted('toggle')?.[0]).toEqual(['value-20']);
		await wrapper.setProps({ selected: ['value-20'] });
		expect(wrapper.text()).toContain('Option 0');
		await wrapper.get('[aria-label="Topics page number"]').setValue(3);
		expect(wrapper.text()).toContain('Option 44');
		await wrapper.get('button[aria-expanded="true"]').trigger('click');
		expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(5);
		expect(wrapper.find('nav').exists()).toBe(false);
	});

	it('does not paginate expanded lists of up to 20 options', async () => {
		const options = Array.from({ length: 7 }, (_, index) => ({
			value: `${index}`,
			label: `Option ${index}`,
			count: 1,
		}));
		const wrapper = mount(FilterOptions, {
			props: { label: 'Source', options, selected: [], total: 10 },
			global: { stubs: ['UIcon'] },
		});
		await wrapper.get('button[aria-expanded="false"]').trigger('click');
		expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(7);
		expect(wrapper.find('nav').exists()).toBe(false);
	});

	it('hides filter counts while loading or unavailable, but shows real zeroes', async () => {
		const wrapper = mount(FilterOptions, {
			props: {
				label: 'Source',
				options: [
					{ value: 'known', label: 'Known', count: 0 },
					{ value: 'unknown', label: 'Unknown', count: null },
				],
				selected: ['unknown'],
				total: 10,
				loading: true,
			},
			global: { stubs: ['UIcon'] },
		});
		expect(wrapper.findAll('.filter-options__count')).toHaveLength(0);
		await wrapper.setProps({ loading: false });
		expect(wrapper.findAll('.filter-options__count').map((count) => count.text())).toEqual(['0']);
	});

	it('preserves search parameters in tool links only when arriving from search', async () => {
		const tool = {
			id: 'tool id',
			label: 'Example',
			name: 'Example',
			description: '',
			type: [],
			topics: [],
			operations: [],
			sourcesLabels: {},
			publications: [],
			license: [],
			webpage: '',
		};
		const wrapper = mount(ToolCard, { props: { tool } });
		expect(wrapper.getComponent({ name: 'NuxtLink' }).props('to')).toEqual({
			path: '/tool/tool%20id',
			query: undefined,
		});
		await wrapper.setProps({ searchQuery: { q: 'a & b', source: 'biotools,bioconda' } });
		expect(wrapper.getComponent({ name: 'NuxtLink' }).props('to')).toEqual({
			path: '/tool/tool%20id',
			query: { q: 'a & b', source: 'biotools,bioconda', fromSearch: '1' },
		});
	});

	it('expands and collapses the topic tags using the more button', async () => {
		const tool = {
			id: 'tool',
			label: 'Example',
			name: 'Example',
			description: '',
			type: [],
			topics: Array.from({ length: 8 }, (_, index) => ({ term: `Topic ${index}`, uri: '' })),
			operations: [],
			sourcesLabels: {},
			publications: [],
			license: [],
			webpage: '',
		};
		const wrapper = mount(ToolCard, {
			props: { tool },
			global: { stubs: { UTooltip: { template: '<span><slot /></span>' }, UIcon: true } },
		});
		const button = wrapper.get('.tool-card__more');
		expect(button.text()).toBe('+2 more');
		await button.trigger('click');
		expect(button.attributes('aria-expanded')).toBe('true');
		expect(wrapper.text()).toContain('Topic 7');
		await button.trigger('click');
		expect(wrapper.text()).not.toContain('Topic 7');
	});

	it('opens FAIR scores on hover and uses the detail score colors', async () => {
		const wrapper = mount(FairIndicator, {
			props: { name: 'Example', fairsoft: { F: 0.8, A: 0.4, I: 0 } },
		});
		const button = wrapper.get('button');
		expect(button.attributes('aria-expanded')).toBe('false');
		await wrapper.trigger('mouseenter');
		expect(button.attributes('aria-expanded')).toBe('true');
		expect(wrapper.text()).toContain('Findability');
		expect(wrapper.get('[aria-label="80 out of 100"]').text()).toBe('80');
		expect(wrapper.text()).toContain('N/A');
		const dots = wrapper.findAll('.fair-indicator__dot');
		expect((dots[0].element as HTMLElement).style.backgroundColor).toBe('rgb(29, 158, 117)');
		expect((dots[1].element as HTMLElement).style.backgroundColor).toBe('rgb(255, 178, 54)');
		expect((dots[2].element as HTMLElement).style.backgroundColor).toBe('rgb(255, 178, 54)');
		expect((dots[3].element as HTMLElement).style.backgroundColor).toBe('rgb(208, 208, 208)');
		await wrapper.trigger('mouseleave');
		expect(button.attributes('aria-expanded')).toBe('false');
		await button.trigger('click');
		expect(button.attributes('aria-expanded')).toBe('true');
		await button.trigger('keydown.esc');
		expect(button.attributes('aria-expanded')).toBe('false');
	});
});
