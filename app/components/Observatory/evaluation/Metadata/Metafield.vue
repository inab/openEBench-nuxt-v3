<template>
	<div :class="nCols">
		<div>
			<div class="d-flex">
				<HeaderAvatar :field="field" :field-name="title" :disabled-tooltip="true" />

				<span id="title" class="text-body" style="color: #0b579f !important">
					{{ title }}
				</span>

				<button v-if="increasable" class="btn btn-icon btn-light ms-2" @click="addEntry(valueType)">
					<UIcon name="i-heroicons-plus-circle-20-solid" class="mx-2 text-gray-500" />
				</button>
			</div>

			<!-- Slot for inputField -->
			<slot name="inputField"></slot>
		</div>
	</div>
</template>
<script setup lang="ts">
import HeaderAvatar from '@/components/Observatory/evaluation/Metadata/HeaderAvatar.vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

const metadataStore = useMetadataStore();

// PROPS
const props = defineProps<{
	title: string;
	nCols: string;
	field: string;
	valueType: string;
	increasable: boolean;
}>();

// Continuar con los metodos addEntry y removeEntry
const addEntry = (addedValue: unknown) => {
	// addedvalue is the value of the input field, which is always empty
	// sometimes it is an object, sometimes it is an array
	const payload = {
		field: props.field,
		value: addedValue,
	};
	metadataStore.addEntry(payload);
	// this.$forceUpdate();
};
</script>
<style scoped>
#title {
	font-size: 1rem;
	color: #0b579f !important;
}
</style>
