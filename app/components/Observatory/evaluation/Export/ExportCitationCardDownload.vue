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
							<UButton class="bg-primaryOeb-600 px-3" @click="download()">
								{{ alert.iconText }}</UButton
							>
						</div>
					</div>
				</template>
			</UAlert>
		</div>
	</div>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';
const metadataStore = useMetadataStore();

const fileName = ref('CITATION.cff');
const alert = ref({
	title: 'Download Citation',
	id: 'download',
	icon: 'i-material-symbols-download-2-rounded',
	description: 'Click "Download" to save the citation file in CFF format to your device.',
	iconText: 'Download',
});

const toolMetadataCFF = computed(() => metadataStore.getToolMetadataCFF);

// Methods
const download = () => {
	const yaml = toolMetadataCFF.value;

	if (!yaml) {
		console.error('No hay contenido YAML para descargar.');
		return;
	}

	const blob = new Blob([yaml as BlobPart], { type: 'text/yaml' });
	const url = window.URL.createObjectURL(blob);

	const link = document.createElement('a');
	link.href = url;
	link.setAttribute('download', fileName.value);

	document.body.appendChild(link);
	link.click();

	URL.revokeObjectURL(url);
	document.body.removeChild(link);
};
</script>
