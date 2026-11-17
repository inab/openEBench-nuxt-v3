<template>
	<div class="mb-3" :class="nCols">
		<div class="d-flex">
			<HeaderAvatar :field="field" :field-name="title" :disabled-tooltip="true" />
			<span class="text-body title" style="color: #0b579f !important">{{ title }}</span>
			<UButton color="neutral" variant="ghost" class="p-1.5 mx-2 rounded-full" @click="addEntry">
				<UIcon name="i-heroicons-plus-circle-20-solid" class="text-gray-500" />
			</UButton>
		</div>

		<!-- Iterate through the entries and pass them to URLForm component -->
		<MetadataEntry
			v-for="(entry, index) in localValue"
			:id="entry.id"
			:key="entry.id"
			:field="field"
			:value="entry.term"
		>
			<URLForm
				:id="entry.id"
				:value="entry.term"
				:index="index"
				:field="field"
				:label="label"
				@update="updateEntry"
				@remove="removeEntry"
			/>
		</MetadataEntry>
	</div>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue';
import HeaderAvatar from '@/components/Observatory/evaluation/Metadata/HeaderAvatar.vue';
import URLForm from './URLForm.vue';
import MetadataEntry from './MetadataEntry.vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

const metadataStore = useMetadataStore();

// PROPS
const props = defineProps<{
	title: string;
	field: string;
	valueType: string;
	nCols: string;
	increasable: boolean;
	value: { id: number; term: string }[];
	label: string;
}>();

// Local copy of the value prop
const localValue = ref<{ id: number; term: string }[]>(JSON.parse(JSON.stringify(props.value)));

// Watch for changes in the `value` prop to keep `localValue` in sync
watch(
	() => props.value,
	(newValue) => {
		localValue.value = JSON.parse(JSON.stringify(newValue));
	},
	{ deep: true } // Deep watch if necessary
);

// Methods
const removeEntry = (index: number) => {
	const payload = {
		field: props.field,
		index,
	};
	metadataStore.removeEntry(payload);
};
const addEntry = () => {
	// do you want to add the empty value or do you want to add the new value?
	const payload = {
		field: props.field,
		value: '',
	};
	metadataStore.addEntry(payload);
};

const updateEntry = ({ index, value }: { index: number; value: { id: number; term: string } }) => {
	const payload = {
		field: props.field,
		index,
		value,
	};
	const entry = localValue.value[index];
	if (entry) localValue.value[index] = value;
	metadataStore.changeEntry(payload); // Update Vuex store
};
</script>
<style scoped>
.title {
	font-size: 1rem !important;
	color: #0b579f !important;
}
</style>
