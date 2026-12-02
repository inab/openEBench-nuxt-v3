<template>
	<div class="container px-2 sm:px-5 my-5">
		<UTabs :items="items" class="w-full oeb-tabs">
			<template #content="{ item }">
				<div v-if="item.component === 'FAIRresults'">
					<FAIRresults />
				</div>
				<div v-else-if="item.component === 'MetadataActions'">
					<MetadataActions />
				</div>
				<div v-else-if="item.component === 'CitationActions'">
					<CitationActions />
				</div>
			</template>
		</UTabs>
	</div>
</template>
<script setup lang="ts">
import FAIRresults from './FAIRresults.vue';
import MetadataActions from './MetadataActions.vue';
import CitationActions from './CitationActions.vue';

// Item for tabs
const items = [
	{
		label: 'FAIRsoft Indicators',
		component: 'FAIRresults',
	},
	{
		label: 'Metadata',
		component: 'MetadataActions',
	},
	{
		label: 'Citation',
		component: 'CitationActions',
	},
];
</script>

<style scoped>
:deep(.export-card) {
	align-items: center;
	gap: 1.5rem;
}

:deep(.export-card [data-slot='wrapper']) {
	min-width: 0;
}

:deep(.export-card [data-slot='description']) {
	color: #6b7280;
	opacity: 1;
}
</style>
