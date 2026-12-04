import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CommunityCard from '@/components/Cards/CommunityCard/CommunityCard.vue';

describe('community and project cards', () => {
	it('does not show keywords while the display is pending a decision', () => {
		const wrapper = mount(CommunityCard, {
			props: {
				id: 'example',
				acronym: 'Example',
				name: 'Example community',
				logo: '',
				links: [],
				status: 'active',
				benchmarkingEvents: [],
				referenceTools: [],
				summary: '',
				to: '/benchmarking/example',
				keywords: [' Genomics ', '', 'Health'],
			},
			global: { stubs: ['NuxtLink', 'FontAwesomeIcon', 'UIcon'] },
		});

		expect(wrapper.find('.community-card__keywords').exists()).toBe(false);
	});
});
