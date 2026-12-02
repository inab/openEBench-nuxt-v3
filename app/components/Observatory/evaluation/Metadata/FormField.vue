<template>
	<div class="row mx-1 mt-2">
		<div class="flex items-start gap-2 w-full">
			<UInput
				v-model="model"
				placeholder=""
				:ui="{ base: 'peer' }"
				class="w-full focus-within:ring-1 focus-within:ring-primaryOeb-500 focus-within:text-primaryOeb-500"
				:class="['border-1 rounded-md px-0', ...textClass]"
				@update:model-value="changeValue"
			/>
			<UButton
				v-if="increasable"
				color="neutral"
				variant="ghost"
				class="p-1.5 shrink-0 rounded-full"
				@click="emitRemove"
			>
				<UIcon name="i-heroicons-x-circle-20-solid" class="text-gray-500" />
			</UButton>
		</div>
	</div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';

const metadataStore = useMetadataStore();

// Props
const props = defineProps({
	item: {
		type: String,
		default: '',
	},
	index: {
		type: Number,
		default: 0,
	},
	id: {
		type: Number,
		default: 0,
	},
	increasable: {
		type: Boolean,
		default: true,
	},
	field: {
		type: String,
		default: '',
	},
	textClass: {
		type: Array,
		default: () => ['text-sm'],
	},
	label: {
		type: String,
		default: '',
	},
});

const emit = defineEmits(['remove']);

const emitRemove = () => {
	emit('remove', props.index);
};

// State and logic
const model = ref('');

// onMounted
onMounted(() => {
	model.value = props.item;
});

// Methods
const changeValue = () => {
	const newValue = {
		id: props.id,
		term: model.value,
	};
	const payload = {
		field: props.field,
		index: props.index,
		value: newValue,
	};
	metadataStore.changeEntry(payload);
};
</script>
