import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import CommunityEvent from '@/components/Dashboard/entries/events/CommunityEvent.vue';
import { privileges } from '~~/constants/privileges';

vi.mock('~~/stores/user.ts', () => ({
	useUser: () => ({ getContactsList: [{ id: 'contact', name: 'Contact' }] }),
}));

describe('automated event field', () => {
	it('updates when another event is loaded and respects read-only access', async () => {
		const wrapper = mount(CommunityEvent, {
			props: {
				id: 'event-1',
				communityId: 'community-1',
				eventObj: { _id: 'event-1', community_id: 'community-1', is_automated: true },
				isLoadingData: false,
				isView: false,
				eventPrivileges: privileges.owner.event,
				challenges: [],
				isLoadinChallenges: false,
				tabIndex: '0',
				eventContacts: [],
			},
			global: {
				stubs: {
					CustomTab: true,
					CustomTabBody: { template: '<div><slot /></div>' },
					UForm: { template: '<form><slot /></form>' },
					USelect: {
						props: ['modelValue', 'disabled'],
						template: '<button :disabled="disabled">{{ modelValue }}</button>',
					},
					VueDatePicker: true,
					CustomDialog: true,
					FontAwesomeIcon: true,
				},
			},
		});

		expect(wrapper.get('#event-automated').text()).toBe('true');
		await wrapper.setProps({
			eventObj: { _id: 'event-2', community_id: 'community-1', is_automated: false },
		});
		expect(wrapper.get('#event-automated').text()).toBe('false');
		await wrapper.setProps({ isView: true });
		expect(wrapper.get('#event-automated').attributes('disabled')).toBeDefined();
	});
});
