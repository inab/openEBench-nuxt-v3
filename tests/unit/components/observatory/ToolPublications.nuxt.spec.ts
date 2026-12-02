import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ToolCard from '@/components/Tools/Search/Card/ToolCard.vue';
import type { ToolCard as ToolCardData } from '~~/stores/tool';

const tool: ToolCardData = {
	id: '123',
	name: 'Test',
	label: 'Test',
	description: '',
	type: [],
	topics: [],
	operations: [],
	sourcesLabels: {},
	publications: [
		{ title: 'Newest study', year: 2024, pmcid: 'PMC123' },
		{ title: 'Older study', year: 2020 },
	],
	license: [],
	webpage: '',
};

function card(publications = tool.publications) {
	return mount(ToolCard, {
		props: { tool: { ...tool, publications }, searchQuery: { q: 'test' } },
		global: {
			stubs: {
				UTooltip: { props: ['text'], template: '<div :title="text"><slot /></div>' },
				FairIndicator: true,
			},
		},
	});
}

describe('tool card publications', () => {
	it('links the latest PMC publication and preserves search context for other publications', () => {
		const wrapper = card();
		const link = wrapper.find('a[href*="pmc.ncbi.nlm.nih.gov"]');
		expect(link.attributes('href')).toBe('https://pmc.ncbi.nlm.nih.gov/articles/PMC123/');
		expect(link.element.parentElement?.getAttribute('title')).toContain('Newest study');
		const other = wrapper.findAll('a').find((item) => item.text().includes('Other publications'));
		expect(other!.attributes('href')).toBe('/tool/123?q=test&fromSearch=1#citation');
	});

	it('offers a title search when no publication identifier is available', () => {
		const wrapper = card([{ title: 'A tool study' }]);
		expect(wrapper.find('a[href*="google.com"]').attributes('href')).toBe(
			'https://www.google.com/search?q=A%20tool%20study'
		);
	});
});
