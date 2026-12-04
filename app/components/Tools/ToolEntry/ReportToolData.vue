<template>
	<aside class="report-card">
		<div>
			<h2>Have a question about this tool's information?</h2>
			<p>
				OpenEBench brings together tool information from different sources. If something looks
				unexpected or you have a question, let us know and we can review it together.
			</p>
		</div>
		<UButton variant="outline" @click="open = true">Contact us about this data</UButton>
	</aside>

	<UModal
		v-model:open="open"
		title="Contact us about tool data"
		description="Choose an area and describe what you would like us to review. Your email app will open a draft."
	>
		<template #body>
			<form class="report-form" @submit.prevent="draftLink?.open()">
				<SupportContextFields
					v-model:name="name"
					v-model:affiliation="affiliation"
					v-model:website="website"
					:form-id="formId"
				/>
				<fieldset v-for="(issue, index) in issues" :key="issue.id" class="report-form__issue">
					<legend>Item {{ index + 1 }}</legend>
					<label :for="`${formId}-${issue.id}-category`">Area *</label>
					<select
						:id="`${formId}-${issue.id}-category`"
						v-model="issue.category"
						class="form-select"
						required
					>
						<option value="" disabled>Select an area</option>
						<option v-for="category in categories" :key="category" :value="category">
							{{ category }}
						</option>
					</select>
					<label :for="`${formId}-${issue.id}-description`"
						>What would you like us to review? *</label
					>
					<textarea
						:id="`${formId}-${issue.id}-description`"
						v-model="issue.description"
						class="form-control"
						rows="3"
						required
					/>
					<button
						v-if="issues.length > 1"
						type="button"
						class="report-form__remove"
						:aria-label="`Remove item ${index + 1}`"
						@click="issues.splice(index, 1)"
					>
						Remove item
					</button>
				</fieldset>
				<UButton type="button" variant="outline" icon="i-heroicons-plus" @click="addIssue">
					Add another item
				</UButton>
				<p class="report-form__help">Review and send the draft from your email app.</p>
				<SupportDraftLink v-if="validForm" ref="draftLink" :href="mailToLink" />
				<p v-else class="report-form__help">
					Fill in your name and affiliation, and choose an area and describe each item to open an
					email draft.
				</p>
			</form>
		</template>
	</UModal>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { TOOL_SECTIONS } from '@/utils/toolSections';
import { supportContext, supportMailto } from '~~/constants/support';
import SupportContextFields from '@/components/Common/SupportContextFields.vue';
import SupportDraftLink from '@/components/Common/SupportDraftLink.vue';

const props = defineProps<{ toolName: string; toolId: string }>();
const categories = [
	'General information',
	...TOOL_SECTIONS.map((section) => section.title),
	'FAIR scores',
	'Other',
];
const formId = `report-tool-${useId()}`;
const open = ref(false);
const name = ref('');
const affiliation = ref('');
const website = ref('');
const issues = ref([{ id: 0, category: '', description: '' }]);
const draftLink = ref<InstanceType<typeof SupportDraftLink> | null>(null);
let nextId = 1;

function addIssue() {
	issues.value.push({ id: nextId++, category: '', description: '' });
}

const validForm = computed(
	() =>
		name.value.trim() &&
		affiliation.value.trim() &&
		!website.value &&
		issues.value.every((issue) => issue.category && issue.description.trim())
);
const mailToLink = computed(() => {
	const body = [
		supportContext(name.value, affiliation.value),
		`Tool: ${props.toolName}`,
		`Tool ID: ${props.toolId}`,
		...issues.value.map(
			(issue, index) => `Item ${index + 1}: ${issue.category}\n${issue.description.trim()}`
		),
	].join('\n\n');
	return supportMailto(`Question about tool data for ${props.toolName}`, body);
});
</script>

<style scoped>
.report-card {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 1rem 1.25rem;
	margin-bottom: 1.5rem;
	border: 1px solid #dee2e6;
	border-radius: 0.75rem;
	background: #f8fafc;
}

.report-card h2 {
	font-size: 1rem;
	font-weight: 600;
}

.report-card p {
	margin: 0.25rem 0 0;
	color: #5a6875;
	font-size: 0.875rem;
}

.report-form__issue {
	display: grid;
	gap: 0.5rem;
	margin-bottom: 1rem;
}

.report-form__issue legend {
	font-size: 1rem;
	font-weight: 600;
}

.report-form__issue label {
	font-weight: 500;
}

.report-form__remove {
	width: fit-content;
	color: #0b579f;
	text-decoration: underline;
}

.report-form__help {
	margin: 1rem 0 0.5rem;
	color: #5a6875;
	font-size: 0.875rem;
}
</style>
