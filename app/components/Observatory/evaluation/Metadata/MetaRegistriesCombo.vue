<template>
	<div>
		<div class="d-flex mb-2">
			<HeaderAvatar :field="field" :field-name="title" :disabled-tooltip="true" />
			<span class="text-body title" style="color: #0b579f !important">{{ title }}</span>
		</div>

		<div class="mt-3 ms-3">
			<USelectMenu
				v-model="selectedItem"
				:items="registries"
				multiple
				:placeholder="`Select ${title.toLowerCase()}`"
				:aria-label="title"
				class="w-full"
				@update:model-value="changeValue"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import HeaderAvatar from '@/components/Observatory/evaluation/Metadata/HeaderAvatar.vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

const metadataStore = useMetadataStore();

// PROPS
const props = defineProps<{
	title: string;
	field: string;
	selected: string[];
	registries: string[];
}>();

const selectedItem = ref([...props.selected]);

const changeValue = () => {
	const payload = {
		field: props.field,
		value: selectedItem.value,
	};
	metadataStore.updateSelectorEntry(payload);
};
</script>

<style scoped>
.title {
	font-size: 1rem !important;
	color: #0b579f !important;
}
</style>
