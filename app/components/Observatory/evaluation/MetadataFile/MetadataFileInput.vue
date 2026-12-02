<template>
	<div class="container mx-auto p-4">
		<UTabs :items="items" class="w-full oeb-tabs">
			<template #leading="{ item }">
				<UIcon :name="item.icon" data-slot="leadingIcon" class="size-4" />
			</template>
			<template #content="{ item: tab }">
				<UCard
					:ui="{
						root: 'shadow-none divide-none',
						body: 'py-0 sm:p-2',
						header: 'py-3',
					}"
				>
					<!-- Header -->
					<template #header>
						<p class="mt-1 text-sm dark:text-gray-400">
							{{ tab.description }}
						</p>
					</template>

					<!-- Content -->
					<div v-if="tab.key === 'upload file'">
						<MetadataFileUpload />
					</div>
					<div v-else-if="tab.key === 'enter url'" class="space-y-3">
						<MetadataFileURL />
					</div>
				</UCard>
			</template>
		</UTabs>

		<DialogParseMetadata />
		<ErrorDialogParseMetadata />
	</div>
</template>

<script setup lang="ts">
import MetadataFileUpload from './MetadataFileUpload.vue';
import MetadataFileURL from './MetadataFileURL.vue';
import DialogParseMetadata from './DialogParseMetadata.vue';
import ErrorDialogParseMetadata from './ErrorDialogParseMetadata.vue';

// Item for tabs
const items = [
	{
		key: 'upload file',
		label: 'Upload File',
		icon: 'i-material-symbols-upload-2-rounded',
		description: 'Select a file from your computer to upload:',
	},
	{
		key: 'enter url',
		label: 'Enter Url',
		icon: 'i-ic-twotone-insert-link',
		description: 'Enter the URL of the metadata file:',
	},
];
</script>
