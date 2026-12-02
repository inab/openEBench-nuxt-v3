import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ContactsPage from '@/pages/dashboard/contacts/index.vue';
import { MOCKED_USER, useAuth } from '~~/test/mocks/auth';

const auth = useAuth();
let wrapper: VueWrapper | undefined;

const contactsListStub = {
	name: 'ContactsList',
	props: ['contactsData', 'isLoading', 'token'],
	template: '<div data-testid="contacts-list" />',
};

function mountPage() {
	wrapper = mount(ContactsPage, {
		global: {
			stubs: {
				ContactsList: contactsListStub,
				DashboardContactsList: contactsListStub,
				BreadcrumbsBar: true,
				UAccordion: { template: '<div><slot name="contacts" /></div>' },
				UIcon: true,
				NuxtLink: true,
				FontAwesomeIcon: true,
			},
		},
	});
	return wrapper;
}

describe('dashboard contacts', () => {
	beforeEach(() => {
		auth.status.value = 'loading';
		auth.data.value = { ...MOCKED_USER, accessToken: '' };
	});

	afterEach(() => {
		wrapper?.unmount();
		auth.status.value = 'authenticated';
		auth.data.value = MOCKED_USER;
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('loads contacts when the authenticated session arrives after mount', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValue(
				new Response(
					JSON.stringify([
						{ _id: 'contact-1', surname: 'Smith', givenName: 'Alex', email: 'alex@example.org' },
					])
				)
			);
		vi.stubGlobal('fetch', fetchMock);
		const page = mountPage();
		expect(fetchMock).not.toHaveBeenCalled();

		auth.data.value = { ...MOCKED_USER, accessToken: 'test-token' };
		auth.status.value = 'authenticated';
		await vi.waitFor(() => {
			expect(page.findComponent(contactsListStub).props('contactsData')).toMatchObject([
				{ _id: 'contact-1', fullName: 'Smith, Alex', email: ['alex@example.org'] },
			]);
		});
		expect(fetchMock.mock.calls[0]?.[0]).toMatch(/\/staged\/Contact$/);
		expect(fetchMock.mock.calls[0]?.[1].headers.Authorization).toBe('Bearer test-token');
	});

	it('shows an error and retries instead of showing an empty list on failure', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce(new Response('', { status: 403 }))
			.mockResolvedValueOnce(new Response('[]'));
		vi.stubGlobal('fetch', fetchMock);
		vi.spyOn(console, 'error').mockImplementation(() => {});
		auth.data.value = { ...MOCKED_USER, accessToken: 'test-token' };
		auth.status.value = 'authenticated';
		const page = mountPage();

		await vi.waitFor(() =>
			expect(page.get('[role="alert"]').text()).toContain('could not be loaded')
		);
		expect(page.findComponent(contactsListStub).exists()).toBe(false);
		await page.get('[role="alert"] button').trigger('click');
		await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
		await vi.waitFor(() => expect(page.findComponent(contactsListStub).exists()).toBe(true));
	});

	it('ignores a stale response when the access token changes', async () => {
		let resolveOldRequest!: (response: Response) => void;
		const oldRequest = new Promise<Response>((resolve) => {
			resolveOldRequest = resolve;
		});
		const fetchMock = vi
			.fn()
			.mockReturnValueOnce(oldRequest)
			.mockResolvedValueOnce(
				new Response(
					JSON.stringify([{ _id: 'new', surname: 'New', givenName: 'Contact', email: [] }])
				)
			);
		vi.stubGlobal('fetch', fetchMock);
		auth.data.value = { ...MOCKED_USER, accessToken: 'old-token' };
		auth.status.value = 'authenticated';
		const page = mountPage();

		auth.data.value = { ...MOCKED_USER, accessToken: 'new-token' };
		await vi.waitFor(() =>
			expect(page.findComponent(contactsListStub).props('contactsData')).toMatchObject([
				{ _id: 'new' },
			])
		);
		expect(fetchMock.mock.calls[0]?.[1].signal.aborted).toBe(true);

		resolveOldRequest(
			new Response(
				JSON.stringify([{ _id: 'old', surname: 'Old', givenName: 'Contact', email: [] }])
			)
		);
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(page.findComponent(contactsListStub).props('contactsData')).toMatchObject([
			{ _id: 'new' },
		]);
	});
});
