<template>
	<div
		role="group"
		:aria-describedby="invalid ? messageId : undefined"
		:class="{ 'metadata-entry-invalid': invalid }"
	>
		<slot />
		<p v-if="invalid" :id="messageId" class="metadata-entry-error" role="alert">
			{{ invalid }}
		</p>
	</div>
</template>

<script setup lang="ts">
import { computed, inject, useId } from 'vue';
import { entryValidationKey } from './metadataEntryValidation';

const props = defineProps<{ field: string; id?: number; value: unknown }>();
const validate = inject(entryValidationKey, () => undefined);
const invalid = computed(() => validate(props.field, props.id, props.value));
const messageId = useId();
</script>

<style scoped>
.metadata-entry-invalid :deep(input:not([type='hidden'])),
.metadata-entry-invalid :deep(textarea),
.metadata-entry-invalid :deep(button[role='combobox']) {
	outline: 1px solid #dc2626 !important;
	outline-offset: 0;
}

.metadata-entry-error {
	margin: 0.25rem 0 0 1rem;
	color: #b91c1c;
	font-size: 0.75rem;
}
</style>
