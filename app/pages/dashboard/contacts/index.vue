<template>
	<div class="dashboard-contacts">
		<BreadcrumbsBar :breadcrumbs-array="routeArray" />
		<div class="w-100 container">
			<div v-if="status == 'authenticated'">
				<UAccordion class="intro-accordion" :items="HEADER_ITEM" default-value="contacts">
					<template #default="{ item }">
						<h2 class="intro-accordion-title">{{ item.label }}</h2>
					</template>
					<template #trailing="{ open }">
						<UIcon
							name="i-heroicons-chevron-right-20-solid"
							class="intro-accordion-icon"
							:class="[open && 'rotate-90']"
						/>
					</template>
					<template #contacts>
						<div class="accordion_contacts__body">
							<div class="dashboard__description text-gray-500">
								<div class="dashboard__description__image">
									<img
										src="assets/images/dashboard/contacts.jpg"
										alt="Contacts image"
										class="metrics__body__img"
									/>
								</div>
								<div class="dashboard__description__text">
									<div class="w-100">
										Communities in OpenEBench utilize a centralized contact register to facilitate
										connections and collaboration among members. This platform allows participants
										to easily identify and connect with experts in specific areas, fostering
										knowledge sharing, partnerships, and the growth of the OpenEBench community.
									</div>
									<div class="w-100 d-flex justify-content-end pt-5">
										<NuxtLink
											id="dashboard-create-contact"
											to="/dashboard/contacts/add"
											class="btn custom-btn btn-primary mb-2 small"
											title="Create new contact"
										>
											<font-awesome-icon :icon="['fas', 'plus']" />
											Create New Contact
										</NuxtLink>
									</div>
								</div>
							</div>
						</div>
					</template>
				</UAccordion>
				<div class="contacts__body">
					<div class="dashboard__description text-gray-500"></div>
					<div v-if="contactsError" class="alert alert-danger" role="alert">
						<p>{{ contactsError }}</p>
						<button type="button" class="btn btn-outline-primary" @click="retryContacts">
							Try again
						</button>
					</div>
					<ContactsList
						v-else
						:contacts-data="contactsList"
						:token="token"
						:is-loading="isLoadingContacts"
					/>
				</div>
			</div>
			<div v-else class="">User is not authenticated</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue';
import ContactsList from '@/components/Dashboard/contacts/ContactsList.vue';
import BreadcrumbsBar from '@/components/Common/BreadcrumbsBar.vue';
import type { Contact } from '~~/types/contact';

definePageMeta({
	middleware: 'require-auth',
	auth: {
		authenticatedOnly: true,
		navigateUnauthenticatedTo: '/login-required',
	},
});

const { data, status } = useAuth();
const runtimeConfig = useRuntimeConfig();

const routeArray = [
	{ label: 'Dashboard', isActualRoute: false, route: '/dashboard' },
	{ label: 'Contacts', isActualRoute: true },
];

const HEADER_ITEM = [
	{
		label: 'Contacts',
		value: 'contacts',
		slot: 'contacts',
	},
];

const token = computed(() => data.value?.accessToken ?? '');
const isLoadingContacts = ref(false);
const contactsList = ref<Contact[]>([]);
const contactsError = ref('');
const retryCount = ref(0);

async function fetchContacts(accessToken: string, signal: AbortSignal): Promise<Contact[]> {
	const response = await fetch(
		scientificServiceUrl(runtimeConfig.public.SCIENTIFIC_SERVICE_URL, 'staged/Contact'),
		{
			method: 'GET',
			signal,
			headers: {
				Authorization: `Bearer ${accessToken}`,
				Accept: 'application/json',
			},
		}
	);
	if (!response.ok) {
		throw new Error(`Failed to load contacts (HTTP ${response.status})`);
	}
	const contacts: unknown = await response.json();
	if (!Array.isArray(contacts)) {
		throw new Error('Invalid contacts response: expected an array');
	}

	return contacts
		.map((contact: Contact) => {
			const rawEmail: unknown = contact.email;
			const legacyContact = contact as Contact & { community_id?: string | string[] };
			let email: string[];
			if (typeof rawEmail === 'string') {
				email = rawEmail.split(',');
			} else if (rawEmail == null) {
				email = [];
			} else if (Array.isArray(rawEmail) && rawEmail.every((value) => typeof value === 'string')) {
				email = rawEmail;
			} else {
				throw new Error('Invalid contacts response: expected email addresses');
			}
			return {
				...legacyContact,
				fullName: `${contact.surname}, ${contact.givenName}`,
				email,
				notes: !contact.notes || contact.notes === 'Unknown' ? null : contact.notes,
				community_id:
					typeof legacyContact.community_id === 'string' && legacyContact.community_id
						? legacyContact.community_id.split(',')
						: legacyContact.community_id,
			};
		})
		.sort((a, b) => a.surname.localeCompare(b.surname));
}

function retryContacts() {
	retryCount.value++;
}

onMounted(() => {
	watch(
		[status, token, retryCount],
		async ([authStatus, accessToken], _previous, onCleanup) => {
			contactsList.value = [];
			contactsError.value = '';
			isLoadingContacts.value = false;
			if (authStatus !== 'authenticated') return;
			if (!accessToken) {
				contactsError.value = 'Your session has no access token. Please sign in again.';
				return;
			}

			const controller = new AbortController();
			onCleanup(() => controller.abort());
			isLoadingContacts.value = true;
			try {
				const contacts = await fetchContacts(accessToken, controller.signal);
				if (!controller.signal.aborted) contactsList.value = contacts;
			} catch (error) {
				if (!controller.signal.aborted) {
					console.error('Error fetching contacts:', error);
					contactsError.value = 'Contacts could not be loaded. Please try again.';
				}
			} finally {
				if (!controller.signal.aborted) isLoadingContacts.value = false;
			}
		},
		{ immediate: true }
	);
});
</script>

<style lang="scss" scoped>
.dashboard__description {
	display: flex;
	&__image {
		margin-right: 40px;
		img {
			max-height: 400px;
		}
	}
	&__text {
		font-size: 16px;
		line-height: 1.5;
	}
}
</style>
