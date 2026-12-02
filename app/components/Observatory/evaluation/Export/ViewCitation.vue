<template>
	<div class="container px-2 sm:px-5 mb-4">
		<div class="row">
			<UAlert color="neutral" variant="outline" class="export-card py-4 bg-white">
				<template #leading>
					<div class="bg-gray-100 w-12 h-12 shrink-0 rounded-full flex items-center justify-center">
						<UIcon :name="alert.icon" class="w-6 h-6 text-gray-400" />
					</div>
				</template>
				<template #title>
					{{ alert.title }}
				</template>
				<template #description>
					<USeparator class="mb-4" />

					<div class="flex flex-wrap items-start gap-3">
						<div class="min-w-0 basis-full sm:basis-0 flex-1">
							{{ alert.description }}
						</div>
						<div class="shrink-0">
							<UButton class="bg-primaryOeb-600 px-3" @click="openDialog()">
								{{ alert.iconText }}</UButton
							>
						</div>
					</div>
				</template>
			</UAlert>
		</div>

		<!-- Detailed results -->
		<Teleport to="body">
			<div
				v-if="dialog"
				class="fixed z-50 inset-0 bg-gray-600/50 overflow-y-auto h-full w-full flex center-text items-center justify-center"
				@click.self="closeDialog"
			>
				<div
					:class="[
						'relative mx-auto p-4 border w-11/12 md:w-5/6 shadow-lg rounded-md bg-white',
						dialogAnimation,
					]"
				>
					<h5 class="mb-4">Preview and Edit</h5>
					<UTextarea
						v-model="yamlContent"
						color="primary"
						variant="outline"
						autoresize
						:ui="{ base: 'w-full' }"
						resize
						class="w-full border p-2 textTextarea rounded-md focus-within:ring-primaryOeb-500 focus-within:border-primaryOeb-500 focus-within:text-primaryOeb-500 max-h-[50vh] mb-3 relative"
					>
						<template #default>
							<span class="absolute -top-2 left-2 bg-white text-xs px-1 z-50"> YAML Content </span>
						</template>
					</UTextarea>
					<p v-if="parseError" role="alert" class="text-sm text-red-600 mb-3">{{ parseError }}</p>

					<!-- Actions -->
					<div class="flex justify-end gap-x-4">
						<UButton class="px-3" color="error" variant="soft" @click="discardChanges()">
							Discard Changes</UButton
						>
						<UButton class="px-3" color="success" variant="soft" @click="saveYaml()">
							Save and Close</UButton
						>
					</div>
				</div>
			</div>
		</Teleport>
	</div>
</template>
<script setup lang="ts">
import { load } from 'js-yaml';

import { ref, watch } from 'vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';
const metadataStore = useMetadataStore();

const props = defineProps<{
	citation: string;
}>();

const alert = ref({
	title: 'Preview and Edit',
	id: 'preview',
	icon: 'i-mdi-eye-check-outline',
	description:
		'You can review and make changes to the metadata before saving. Click "Preview" to see the current metadata in CFF format.',
	iconText: 'Preview',
});
const yamlContent = ref('');
const parseError = ref('');
const dialog = ref(false);
const dialogAnimation = ref('an1');

// Methods
const openDialog = () => {
	dialog.value = true;
};
const closeDialog = () => {
	dialogAnimation.value = 'an2';
	setTimeout(() => {
		dialog.value = false;
		dialogAnimation.value = 'an1';
	}, 10);
};

// Discard changes
const discardChanges = () => {
	yamlContent.value = props.citation;
	parseError.value = '';
	dialog.value = false;
};

// Save changes
const saveYaml = () => {
	try {
		load(yamlContent.value);
		metadataStore.updateToolMetadataCFF(yamlContent.value);
		parseError.value = '';
		dialog.value = false;
	} catch (err) {
		parseError.value = `Invalid YAML: ${err instanceof Error ? err.message : String(err)}`;
	}
};

// Converts object to YAML when component is mounted or citation changes
watch(
	() => props.citation,
	(newVal) => {
		yamlContent.value = newVal;
	},
	{ immediate: true }
);
</script>
<style scoped>
.textTextarea {
	line-height: 0.9;
	font-size: 0.75rem;
	font-family: monospace;
}

.an1 {
	animation: animationup 0.5s ease 0s 1 normal forwards;
}

@keyframes animationup {
	0% {
		transform: scale(0.5);
	}

	100% {
		transform: scale(1);
	}
}

.an2 {
	animation: animationDown 0.5s ease 0s 1 normal forwards;
}

@keyframes animationDown {
	0% {
		transform: scale(1);
	}

	100% {
		transform: scale(0);
	}
}
</style>
