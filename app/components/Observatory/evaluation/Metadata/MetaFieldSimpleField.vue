<template>
	<div :class="nCols">
		<div class="d-flex flex-wrap align-items-center mb-2">
			<HeaderAvatar :field="field" :field-name="title" :disabled-tooltip="true" />
			<span id="title" class="text-body" style="color: #0b579f !important">
				{{ title }}
			</span>

			<UButton
				v-if="increasable"
				color="neutral"
				variant="ghost"
				class="p-1.5 mx-2 rounded-full"
				@click="addEntry"
			>
				<UIcon name="i-heroicons-plus-circle-20-solid" class="text-gray-500" />
			</UButton>
			<span v-if="value.length > 4" class="ms-2 text-xs text-gray-500">
				{{ value.length }} entries. Scroll to see all.
			</span>
		</div>

		<div
			v-if="value.length"
			class="entries-list"
			role="region"
			:aria-label="`${title} entries`"
			tabindex="0"
		>
			<MetadataEntry
				v-for="(item, index) in value"
				:id="item.id"
				:key="item.id"
				:field="field"
				:value="item.term"
				class="row"
			>
				<FormField
					:id="item.id"
					:item="item.term"
					:index="index"
					:field="field"
					:label="label"
					class="mt-2 ml-3"
					@remove="removeEntry(index)"
				/>
			</MetadataEntry>
		</div>
	</div>
</template>
<script setup lang="ts">
import HeaderAvatar from '@/components/Observatory/evaluation/Metadata/HeaderAvatar.vue';
import FormField from './FormField.vue';
import MetadataEntry from './MetadataEntry.vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

const metadataStore = useMetadataStore();
// PROPS
const props = withDefaults(
	defineProps<{
		title: string;
		nCols: string;
		field: string;
		valueType: string;
		label?: string;
		value: { id: number; term: string }[];
		increasable?: boolean;
	}>(),
	{
		label: '',
		increasable: true,
	}
);

// Methods
const addEntry = () => {
	const payload = {
		field: props.field,
		value: '',
	};
	metadataStore.addEntry(payload);
};

const removeEntry = (index: number) => {
	const payload = {
		field: props.field,
		index,
	};
	metadataStore.removeEntry(payload);
};
</script>
<style scoped>
#title {
	font-size: 1rem;
	color: #0b579f;
}
.entries-list {
	max-height: 16rem;
	overflow-y: auto;
	overflow-x: hidden;
	padding-right: 0.5rem;
}
</style>
