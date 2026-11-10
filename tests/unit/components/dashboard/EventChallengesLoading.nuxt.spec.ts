import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import EventChallengesList from '@/components/Dashboard/entries/events/EventChallengesList.vue';

describe('challenge loading state', () => {
	it('shows a loading indicator before showing an empty table', async () => {
		const wrapper = mount(EventChallengesList, {
			props: {
				challenges: [],
				isLoadingChallenges: true,
				commmunityPrivileges: { create: false, read: true, update: false, delete: false },
				eventId: 'OEBE1',
				communityId: 'OEBC1',
			},
			global: {
				stubs: {
					UIcon: true,
					UTable: { template: '<div><slot name="empty" /></div>' },
					UPagination: true,
				},
			},
		});
		expect(wrapper.get('[role="status"]').text()).toContain('Loading challenges');
		expect(wrapper.text()).not.toContain('No challenges found');
		await wrapper.setProps({ isLoadingChallenges: false });
		expect(wrapper.text()).toContain('No challenges found for this event.');
		expect(wrapper.text()).toContain('Showing 0 to 0 of 0 results');
	});
});
