<template>
	<div :class="nCols">
		<div class="d-flex mb-2">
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
		</div>

		<MetadataEntry
			v-for="(item, index) in value"
			:id="item.id"
			:key="item.id"
			:field="field"
			:value="item.term"
		>
			<div class="flex items-start gap-2">
				<div class="min-w-0 flex-1">
					<PublicationField
						:id="item.id"
						:item="item.term"
						:index="index"
						:field="field"
						class="mt-2 ml-3"
					/>
				</div>
				<div class="shrink-0">
					<UButton
						color="neutral"
						variant="ghost"
						aria-label="Remove publication"
						class="p-1.5 top-0.5 rounded-full"
						@click="removeEntry(index)"
					>
						<UIcon name="i-heroicons-x-circle-20-solid" class="text-gray-500" />
					</UButton>
				</div>
			</div>
		</MetadataEntry>
	</div>
</template>
<script setup lang="ts">
import HeaderAvatar from '@/components/Observatory/evaluation/Metadata/HeaderAvatar.vue';
import PublicationField from './PublicationField.vue';
import MetadataEntry from './MetadataEntry.vue';

import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';
const metadataStore = useMetadataStore();

// PROPS
const props = withDefaults(
	defineProps<{
		title: string;
		field: string;
		nCols: string;
		value: {
			id: number;
			term: { title: string; year: string; doi: string; pmid: string; pmcid: string };
		}[];
		increasable?: boolean;
	}>(),
	{
		increasable: true,
	}
);

// Methods
const addEntry = () => {
	const payload = {
		field: props.field,
		value: { title: '', year: '', doi: '', pmid: '', pmcid: '' },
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
</style>
