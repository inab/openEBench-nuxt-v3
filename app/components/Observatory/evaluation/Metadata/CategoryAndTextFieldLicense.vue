<template>
	<div class="row ms-1 me-2 mt-3">
		<div class="col-md-5">
			<label class="block text-xs mb-1">License</label>
			<USelectMenu
				v-model="selectLicense"
				:items="SPDXLicenses"
				search-input
				placeholder="License"
				class="w-full"
				@update:model-value="changeValueName"
			>
			</USelectMenu>
		</div>
		<div class="col-md-7">
			<label class="block text-xs mb-1">URL</label>
			<div class="flex items-center gap-2 w-full">
				<UInput
					v-model="URL"
					placeholder="URL"
					:ui="{ base: 'peer' }"
					class="w-full border-1 rounded-md px-0 text-sm focus-within:ring-primaryOeb-500 focus-within:border-primaryOeb-500 focus-within:text-primaryOeb-500"
					@update:model-value="changeValue"
				/>
				<UButton
					color="neutral"
					variant="ghost"
					aria-label="Remove license"
					class="p-1.5 shrink-0 rounded-full"
					@click="emitRemove"
				>
					<UIcon name="i-heroicons-x-circle-20-solid" class="text-gray-500" />
				</UButton>
			</div>
		</div>
	</div>
</template>
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

const metadataStore = useMetadataStore();
// Define los eventos que el componente puede emitir
const emit = defineEmits(['remove']);

// PROPS
const props = defineProps<{
	field: string;
	item: { name: string; url: string };
	index: number;
	id: number;
}>();

onMounted(() => {
	if (selectLicense.value) findMatchingLicense(selectLicense.value);
});

// Reactive variables
const selectLicense = ref(props.item.name);
const URL = ref(props.item.url);

// Computed property para acceder a las licencias desde la store
const SPDXLicenses = computed<string[]>(() => metadataStore.getSPDXLicenses);

// Methods
// Method for finding and assigning a matching licence
const findMatchingLicense = async (license: string) => {
	try {
		const response = await metadataStore.GET_URL('api/spdx/SPDXLicenses/match/' + license);
		if (
			!response ||
			typeof response !== 'object' ||
			!('match' in response) ||
			typeof response.match !== 'string'
		) {
			throw new Error('Invalid SPDX license match response');
		}
		if (response.match === '') {
			selectLicense.value = license;
		} else {
			selectLicense.value = response.match;
			changeValueName();
		}
	} catch (error) {
		console.error('Error fetching matching license:', error);
	}
};

// Method to change the value and look up the URL associated with the licence
const changeValueName = async () => {
	changeValue();
	if (SPDXLicenses.value.length === 0) {
		// SPDXLicenses has not yet been uploaded → do not check if it includes the licence
		return;
	}

	if (SPDXLicenses.value.includes(selectLicense.value)) {
		try {
			const response = await metadataStore.GET_URL(
				'api/spdx/SPDXLicenses/url/' + selectLicense.value
			);
			if (
				!response ||
				typeof response !== 'object' ||
				!('URL' in response) ||
				typeof response.URL !== 'string'
			) {
				throw new Error('Invalid SPDX license URL response');
			}
			URL.value = response.URL;
		} catch (error) {
			console.error('Error fetching license URL:', error);
		}
	} else {
		// Only if SPDXLicenses has data and does not include selectLicense then URL will be empty.
		URL.value = '';
	}
	changeValue();
};

// Method for updating the value in the store
const changeValue = () => {
	const newValue = {
		id: props.id,
		term: {
			name: selectLicense.value,
			url: URL.value,
		},
	};
	const payload = {
		field: props.field,
		index: props.index,
		value: newValue,
	};
	metadataStore.changeEntry(payload);
};

// Watch to automatically update when props change
// watch(
//   () => props.item,
//   (newItem) => {
//     console.log('Item changed:', newItem);
//     selectLicense.value = newItem.name;
//     URL.value = newItem.url;
//     findMatchingLicense(newItem.name);
//   },
//   { immediate: true }
// );

// Method to emit the ‘remove’ event
const emitRemove = () => {
	emit('remove', props.index);
};
</script>
