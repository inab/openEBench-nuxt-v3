<template>
	<div class="mt-3 ms-1">
		<USelectMenu
			v-model="selectedType"
			:items="typeItems"
			:multiple="false"
			class="w-full"
			@update:model-value="changeValue"
		>
			<template #default="{ modelValue }">
				{{ formatOption(modelValue) }}
			</template>
			<template #item-label="{ item }">
				{{ formatOption(item) }}
			</template>
		</USelectMenu>
	</div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

// Props
const props = defineProps({
	initialSelectedType: {
		type: [String, Array],
		required: false,
		default: '',
	},
	field: {
		type: String,
		required: true,
	},
});

// Store
const metadataStore = useMetadataStore();

// Reactive variables
const selectedType = ref(normalizeType(props.initialSelectedType));
const typeItems = ['cmd', 'web', 'api', 'lib', 'workflow', 'soap', 'db', 'suite'];

// Methods
const changeValue = () => {
	const payload = {
		field: props.field,
		value: selectedType.value ? [selectedType.value] : [],
	};
	metadataStore.updateSelectorEntry(payload); // Usando el método definido en Pinia
};

// Watcher para sincronizar cambios en initialSelectedType
watch(
	() => props.initialSelectedType,
	(newVal) => {
		selectedType.value = normalizeType(newVal);
	}
);

function normalizeType(value) {
	return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
}

// Formatear la opción a mayúsculas
const formatOption = (option) => {
	return option ? String(option).toUpperCase() : '';
};
</script>
