import { defineStore } from 'pinia';
import type { Community } from '~~/types/communities';
import type { Event } from '~~/types/events';
import type { Challenge } from '~~/types/challenge';
import { privileges } from '~~/constants/privileges';
import { fetchPublishedIds } from '~~/app/utils/dashboardPublishedIds';

interface CommunityRole {
	role: string;
	community: string;
}

interface CommunityEvents {
	communityId: string;
	communityEvents: Event[];
}

interface ContactListItem {
	id: string;
	name: string;
}

interface ContactApiRecord {
	_id: string;
	givenName: string;
	surname: string;
}

interface CommunityLink {
	comment?: string;
	label?: string;
	uri?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function isContactApiRecord(value: unknown): value is ContactApiRecord {
	return (
		isRecord(value) &&
		typeof value._id === 'string' &&
		typeof value.givenName === 'string' &&
		typeof value.surname === 'string'
	);
}

function isCommunityLink(value: unknown): value is CommunityLink {
	return (
		isRecord(value) &&
		(value.comment === undefined || typeof value.comment === 'string') &&
		(value.label === undefined || typeof value.label === 'string') &&
		(value.uri === undefined || typeof value.uri === 'string')
	);
}

function isEvent(value: unknown): value is Event {
	return (
		isRecord(value) &&
		(typeof value._id === 'string' || typeof value._id === 'number') &&
		typeof value.community_id === 'string' &&
		(value.bench_contact_ids === undefined ||
			(Array.isArray(value.bench_contact_ids) &&
				value.bench_contact_ids.every((contact) => typeof contact === 'string')))
	);
}

function isChallenge(value: unknown): value is Challenge {
	return (
		isRecord(value) &&
		(typeof value._id === 'string' || typeof value._id === 'number') &&
		typeof value.benchmarking_event_id === 'string' &&
		(value.challenge_contact_ids === undefined ||
			(Array.isArray(value.challenge_contact_ids) &&
				value.challenge_contact_ids.every((contact) => typeof contact === 'string')))
	);
}

async function fetchMissingStagedRecords<T extends { _id: string | number }>(
	token: string,
	resource: 'BenchmarkingEvent' | 'Challenge',
	publishedIds: string[],
	staged: T[],
	isMatchingRecord: (value: unknown) => value is T
): Promise<T[]> {
	const runtimeConfig = useRuntimeConfig();
	const knownIds = new Set(staged.map((record) => String(record._id)));
	const missingIds = [...new Set(publishedIds)].filter((id) => !knownIds.has(id));
	const missing = await Promise.all(
		missingIds.map(async (id) => {
			const response = await fetch(
				scientificServiceUrl(
					runtimeConfig.public.SCIENTIFIC_SERVICE_URL,
					`staged/${resource}/${encodeURIComponent(id)}`
				),
				{
					method: 'GET',
					headers: {
						Authorization: `Bearer ${token}`,
						Accept: 'application/json',
					},
				}
			);
			if (!response.ok) {
				throw new Error(`Failed to load ${resource} ${id} (HTTP ${response.status})`);
			}
			const record: unknown = await response.json();
			if (!isMatchingRecord(record) || String(record._id) !== id) {
				throw new Error(`Invalid ${resource} response for ${id}`);
			}
			return record;
		})
	);
	return [...staged, ...missing];
}

export const useUser = defineStore('user', {
	state: () => ({
		userInfo: {} as object,
		userRoles: [] as string[],
		communitiesRoles: [] as CommunityRole[],
		userCommunities: [] as Community[],
		userCommunitiesEvents: {
			communityId: '',
			communityEvents: [],
		} as CommunityEvents,
		userCommunitiesChallenges: [] as Challenge[],
		contactsList: [] as ContactListItem[],
	}),

	getters: {
		getUserInfo: (state) => state.userInfo,

		getUserRoles: (state) => state.userRoles,

		getUserCommunitiesRoles: (state) => state.communitiesRoles || [],

		getUserCommunities: (state) => state.userCommunities,

		getUserCommunitiesEvents: (state) => state.userCommunitiesEvents,

		getUserCommunitiesChallenges: (state) => state.userCommunitiesChallenges,

		getContactsList: (state) => state.contactsList,
	},

	actions: {
		setUserInfo(userInfo: object) {
			this.userInfo = userInfo;
		},

		setUserRoles(userRoles: string[]) {
			this.userRoles = userRoles;
		},

		setUserCommunitiesRoles(roles: string[] = []) {
			this.communitiesRoles = roles.reduce<CommunityRole[]>((accumulator, rol) => {
				if (!rol) return accumulator;
				const [role = '', community = ''] = rol.split(':');
				accumulator.push({ role, community });
				return accumulator;
			}, []);
		},

		setUserCommunities(userCommunities: Community[]) {
			this.userCommunities = userCommunities;
		},

		setUserCommunitiesEvents(userCommunitiesEvents: CommunityEvents) {
			this.userCommunitiesEvents.communityId = userCommunitiesEvents.communityId;
			this.userCommunitiesEvents.communityEvents = userCommunitiesEvents.communityEvents;
		},

		setUserCommunitiesChallenges(userCommunitiesChallenges: Challenge[]) {
			this.userCommunitiesChallenges = userCommunitiesChallenges;
		},

		async fetchUserPrivileges(token: string) {
			const runtimeConfig = useRuntimeConfig();
			return await fetch(
				scientificServiceUrl(runtimeConfig.public.SCIENTIFIC_SERVICE_URL, 'query/privileges'),
				{
					headers: {
						Authorization: `Bearer ${token}`,
						Accept: 'application/json',
					},
					method: 'GET',
				}
			)
				.then((response) => response.json())
				.then((data) => {
					this.setUserCommunitiesRoles(data);
					return data;
				})
				.catch((error) => console.error('Error:', error));
		},

		async fetchCommunities(token: string) {
			const runtimeConfig = useRuntimeConfig();
			return await fetch(
				scientificServiceUrl(runtimeConfig.public.SCIENTIFIC_SERVICE_URL, 'staged/Community'),
				{
					headers: {
						Authorization: `Bearer ${token}`,
						Accept: 'application/json',
					},
					method: 'GET',
				}
			)
				.then((response) => response.json())
				.then((data) => {
					data = this.formatCommunityData(data);
					data = this.setCommunityPrivileges(data);
					this.setUserCommunities(data);
					return data;
				})
				.catch((error) => console.error('Error:', error));
		},

		async fetchContacts(token: string) {
			const runtimeConfig = useRuntimeConfig();
			const response = await fetch(
				scientificServiceUrl(runtimeConfig.public.SCIENTIFIC_SERVICE_URL, 'staged/Contact'),
				{
					method: 'GET',
					headers: {
						Authorization: `Bearer ${token}`,
						Accept: 'application/json',
					},
				}
			);
			const data: unknown = await response.json();
			console.log('data: ', data);

			if (!Array.isArray(data)) {
				return [];
			}
			return data.filter(isContactApiRecord).map((contact) => ({
				id: contact._id,
				name: `${contact.givenName} ${contact.surname}`,
			}));
		},

		async fetchCommunitiesEvents(token: string, community: string) {
			const runtimeConfig = useRuntimeConfig();
			const response = await fetch(
				scientificServiceUrl(
					runtimeConfig.public.SCIENTIFIC_SERVICE_URL,
					'staged/BenchmarkingEvent'
				),
				{
					headers: {
						Authorization: `Bearer ${token}`,
						Accept: 'application/json',
					},
					method: 'GET',
				}
			);

			if (!response.ok) {
				throw new Error(`Failed to load events (HTTP ${response.status})`);
			}
			const payload: unknown = await response.json();
			if (!Array.isArray(payload)) {
				throw new Error('Invalid events response: expected an array');
			}
			let data = payload.filter(
				(event: unknown): event is Event => isEvent(event) && event.community_id === community
			);
			const publishedIds = await fetchPublishedIds(community, 'event');
			data = await fetchMissingStagedRecords(
				token,
				'BenchmarkingEvent',
				publishedIds,
				data,
				(value): value is Event => isEvent(value) && value.community_id === community
			);
			data = this.formatCommunityEventData(data);
			data = this.setCommunityEventPrivileges(data);
			const eventData = {
				communityId: community,
				communityEvents: data,
			};
			this.setUserCommunitiesEvents(eventData);
			return eventData.communityEvents;
		},

		async fetchCommunitiesChallenge(token: string, event: string) {
			const runtimeConfig = useRuntimeConfig();
			const response = await fetch(
				scientificServiceUrl(runtimeConfig.public.SCIENTIFIC_SERVICE_URL, 'staged/Challenge'),
				{
					headers: {
						Authorization: `Bearer ${token}`,
						Accept: 'application/json',
					},
					method: 'GET',
				}
			);

			if (!response.ok) {
				throw new Error(`Failed to load challenges (HTTP ${response.status})`);
			}
			const payload: unknown = await response.json();
			if (!Array.isArray(payload)) {
				throw new Error('Invalid challenges response: expected an array');
			}
			let data = payload.filter(
				(challenge: unknown): challenge is Challenge =>
					isChallenge(challenge) && challenge.benchmarking_event_id === event
			);
			const publishedIds = await fetchPublishedIds(event, 'challenge');
			data = await fetchMissingStagedRecords(
				token,
				'Challenge',
				publishedIds,
				data,
				(value): value is Challenge => isChallenge(value) && value.benchmarking_event_id === event
			);
			data = this.formatCommunityChallengeData(data);
			data = this.setCommunityChallengePrivileges(data);
			const challengeData = {
				eventId: event,
				eventChallenges: data,
			};
			return challengeData.eventChallenges;
		},

		formatCommunityData(data: Community[]) {
			const runtimeConfig = useRuntimeConfig();
			return data.map((community: Community) => {
				const links = community.links ?? [];
				const linkEntries: unknown = links;
				const logo =
					Array.isArray(linkEntries) && linkEntries.length > 0
						? linkEntries.find(
								(link: unknown): link is CommunityLink =>
									isCommunityLink(link) && (link.comment === '@logo' || link.label === 'Logo')
							)?.uri ||
							'https://raw.githubusercontent.com/inab/openEBench-nuxt/refs/heads/master/static/OEB-minimal-logo-blue.svg'
						: 'https://raw.githubusercontent.com/inab/openEBench-nuxt/refs/heads/master/static/OEB-minimal-logo-blue.svg';
				return {
					_id: community._id,
					name: community.acronym,
					logo: logo,
					links: links,
					status: community.status,
					community_contact: (community.community_contact_ids ?? []).map((contact: string) => {
						return {
							id: contact.replace(/\./g, ' ').split(':')[1],
							name: contact.replace(/\./g, ' '),
						};
					}),
					_metadata: community._metadata ? community._metadata : '',
					to: `${runtimeConfig.public.BASE_URL}/benchmarking/${community._id}`,
					privileges: community.privileges,
					actions: community.actions || {},
				};
			});
		},

		formatCommunityEventData(data: Event[]) {
			const runtimeConfig = useRuntimeConfig();
			return data.map((event: Event) => {
				return {
					_id: event._id,
					name: event.name,
					url: event.url,
					community_id: event.community_id,
					bench_contact: (event.bench_contact_ids ?? [])
						.map((contact: string) => {
							return contact.replace(/\./g, ' ');
						})
						.join(', '),
					dates: event.dates,
					to: `${runtimeConfig.public.BASE_URL}/benchmarking/${event.community_id}/event/${event._id}`,
					privileges: event.privileges || '',
					actions: event.actions || {},
				};
			});
		},

		formatCommunityChallengeData(data: Challenge[]) {
			return data.map((challenge: Challenge) => {
				return {
					_id: challenge._id,
					name: challenge.name,
					acronym: challenge.acronym,
					_schema: challenge._schema,
					benchmarking_event_id: challenge.benchmarking_event_id,
					challenge_contact: (challenge.challenge_contact_ids ?? [])
						.map((contact: string) => {
							return contact.replace(/\./g, ' ');
						})
						.join(', '),
					dates: challenge.dates,
					references: challenge.references,
					metrics_categories: challenge.metrics_categories,
					url: challenge.url,
					orig_id: challenge.orig_id,
					privileges: challenge.privileges || '',
					actions: challenge.actions || {},
				};
			});
		},

		setCommunityPrivileges(data: Community[]): Community[] {
			const userPrivileges = this.getUserCommunitiesRoles;
			data.forEach((community: Community) => {
				community.actions = {};
				community.privileges = 'None';
				if (userPrivileges.length > 0) {
					userPrivileges.some((value: { role: string; community: string }) => {
						if (value.role === 'owner' && value.community === community._id) {
							community.actions = privileges.owner;
							community.privileges = 'Owner';
							return true;
						} else if (value.role === 'manager' && value.community === community._id) {
							community.actions = privileges.manager;
							community.privileges = 'Manager';
							return true;
						} else {
							community.actions = privileges.anyone;
							community.privileges = 'anyone';
							return false;
						}
					});
				}
			});
			return data; // Return the modified data array
		},

		setCommunityEventPrivileges(data: Event[]): Event[] {
			const userPrivileges = this.getUserCommunitiesRoles;
			data.forEach((event: Event) => {
				event.actions = {};
				event.privileges = 'None';
				if (userPrivileges.length > 0) {
					userPrivileges.some((value: { role: string; community: string }) => {
						if (value.role === 'admin') {
							event.actions = privileges.owner;
							event.privileges = 'Owner';
							return true;
						} else if (value.role === 'owner' && value.community === event.community_id) {
							event.actions = privileges.owner;
							event.privileges = 'Owner';
							return true;
						} else if (value.role === 'manager' && value.community === event.community_id) {
							event.actions = privileges.manager;
							event.privileges = 'Manager';
							return true;
						} else {
							event.actions = privileges.anyone;
							event.privileges = 'anyone';
							return false;
						}
					});
				}
			});
			return data;
		},

		setCommunityChallengePrivileges(data: Challenge[]): Challenge[] {
			const userPrivileges = this.getUserCommunitiesRoles;
			data.forEach((event: Challenge) => {
				event.actions = {};
				event.privileges = 'None';
				if (userPrivileges.length > 0) {
					userPrivileges.some((value: { role: string; community: string }) => {
						if (value.role === 'admin') {
							event.actions = privileges.owner;
							event.privileges = 'Owner';
							return true;
						} else if (value.role === 'owner' && value.community === event.community_id) {
							event.actions = privileges.owner;
							event.privileges = 'Owner';
							return true;
						} else if (value.role === 'manager' && value.community === event.community_id) {
							event.actions = privileges.manager;
							event.privileges = 'Manager';
							return true;
						} else {
							event.actions = privileges.anyone;
							event.privileges = 'anyone';
							return false;
						}
					});
				}
			});
			return data;
		},
	},
});
