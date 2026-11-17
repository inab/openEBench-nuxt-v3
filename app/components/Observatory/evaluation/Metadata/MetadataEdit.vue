<template>
	<div ref="editor" class="container px-2 px-md-5 my-5">
		<UAccordion
			v-model="expandedPanel"
			:items="items"
			class="metadata-accordion"
			:ui="{
				root: 'flex w-full flex-col',
				item: 'metadata-panel w-full',
				trigger:
					'group flex w-full items-center gap-1.5 bg-transparent p-4 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline-primaryOeb-500',
				content: 'pt-1.5 pb-3 text-sm text-gray-500',
			}"
			@update:model-value="scrollToPanel"
		>
			<template #default="{ item }">
				<span class="min-w-0 flex-1 truncate ms-3">{{ item.label }}</span>
			</template>
			<template #trailing="{ index, open }">
				<div class="ms-auto flex shrink-0 items-center gap-2">
					<PanelHeader
						class="metadata-panel-status"
						:fields="metadataFields[metadataKeys[index] as keyof typeof metadataFields]"
						:field-names="
							metadataFieldNames[metadataKeys[index] as keyof typeof metadataFieldNames]
						"
						:visible-ticks="!open"
					/>
					<UIcon
						name="i-heroicons-chevron-right-20-solid"
						class="w-5 h-5 transform transition-transform duration-200 ms-4"
						:class="[open && 'rotate-90']"
					/>
				</div>
			</template>

			<!-- CONTENTS -->
			<template #content="{ item }">
				<!-- Content 0. Identity -->
				<div v-if="item.label == '0. Identity'" class="p-4">
					<div class="mt-0 row mx-0">
						<!-- Name -->
						<MetaField title="Name" field="label" value-type="" n-cols="col-4" :increasable="false">
							<template #inputField>
								<FormField
									field="label"
									:increasable="false"
									:item="toolMetadata.label[0]"
									:text-class="nameTextClass()"
								/>
							</template>
						</MetaField>

						<!-- Type -->
						<MetaField
							title="Type of Software"
							field="type"
							value-type=""
							n-cols="col-3"
							:increasable="false"
						>
							<template #inputField>
								<SelectorType field="type" :initial-selected-type="toolMetadata.type" />
							</template>
						</MetaField>

						<!-- Version -->
						<MetaField
							title="Version"
							field="version"
							value-type=""
							n-cols="col-4"
							:increasable="false"
						>
							<template #inputField>
								<VersionCombo
									field="version"
									:initial-selected-version="toolMetadata.version"
									:versions="toolMetadata.other_versions"
								/>
							</template>
						</MetaField>
					</div>

					<div class="mt-4 row mx-0 align-items-center">
						<!-- Description -->
						<MetaTextArea
							title="Description"
							field="description"
							:value="toolMetadata.description"
							n-cols="col-8"
						>
						</MetaTextArea>
						<!-- Alert -->
						<div v-if="toolMetadata.description.length > 1" class="col-4">
							<UAlert
								:ui="{
									root: 'bg-[#DBEAFE] text-gray-900 ring-1 ring-blue-200',
								}"
								icon="mdi-alert-circle"
								description="Only the first description will appear in the exported
									metadata."
								class="p-2 text-gray-900"
							/>
						</div>
					</div>

					<div class="mt-4 row mx-0 align-items-center">
						<!-- Webpage -->
						<MetaFieldURLField
							title="Webpage"
							:value="toolMetadata.webpage"
							field="webpage"
							value-type="string"
							n-cols="col-8"
							label="URL"
							:increasable="true"
						/>
						<!-- Alert -->
						<div v-if="toolMetadata.webpage.length > 1" class="col-4">
							<UAlert
								:ui="{
									root: 'bg-[#DBEAFE] text-gray-900 ring-1 ring-blue-200',
								}"
								icon="mdi-alert-circle"
								description="Only the first URL will appear in the exported
									metadata."
								class="p-2 text-gray-900"
							/>
						</div>
					</div>
				</div>

				<!-- Content 1. Accessibility / License -->
				<div v-if="item.label == '1. Accessibility / License'" class="p-4">
					<!-- License  -->
					<div class="mt-0 d-flex flex-col justify-space-between">
						<div class="mt-0 row mx-0 align-items-start">
							<MetaFieldLicense
								title="License"
								:value="toolMetadata.license"
								field="license"
								class="col-9"
								:increasable="true"
							/>
							<!-- Alert -->
							<div
								v-if="toolMetadata.license.length > 1 && toolMetadata.license[1].length > 0"
								class="col-3 pt-4"
							>
								<UAlert
									icon="mdi-alert-circle"
									color="info"
									variant="soft"
									description="Several licenses"
									class="p-2 text-gray-900"
								/>
							</div>
						</div>
					</div>
					<!-- Registries / Package managers -->
					<div class="mt-5 row mx-0 align-items-start">
						<MetaRegistriesCombo
							title="Registries / Package managers"
							field="registries"
							:selected="toolMetadata.registries"
							:registries="registries"
							class="col-6"
						/>

						<!-- E-Infrastructures -->
						<MetaRegistriesCombo
							title="E-Infrastructures"
							field="e_infrastructures"
							:selected="toolMetadata.e_infrastructures"
							:registries="eInfrastructures"
							class="col-6"
						/>
					</div>
					<!-- Source Code -->
					<div class="mt-5 row mx-0">
						<MetaFieldURLField
							title="Source Code"
							:value="toolMetadata.src"
							field="src"
							value-type="string"
							n-cols="col-9"
							label="URL"
							:increasable="true"
						/>
					</div>

					<!-- Other Download Link -->
					<div class="mt-5 row mx-0">
						<MetaFieldURLField
							title="Other Download Link"
							:value="toolMetadata.links"
							field="links"
							value-type="string"
							n-cols="col-9"
							label="URL"
							:increasable="true"
						/>
					</div>

					<!-- Registration not mandatory -->
					<div class="mt-5 row mx-0">
						<MetaCheckbox
							:item="toolMetadata.registration_not_mandatory"
							label="Registration is NOT mandatory to use the software or obtain a working version of it."
							color="primary"
							field="registration_not_mandatory"
							title="Registration Not Mandatory"
							n-cols="col-12"
						/>
					</div>

					<!-- Availility as library or API -->
					<div class="mt-5 row mx-0">
						<MetaCheckbox
							v-if="toolMetadata.type != 'lib' && toolMetadata.type != 'api'"
							:item="toolMetadata.api_lib"
							label="This software is available as a library or/and API."
							color="primary"
							field="api_lib"
							title="Availability as library or API"
							n-cols="col-12"
						/>
					</div>
				</div>

				<!-- Content 2. Documentation -->
				<div v-if="item.label == '2. Documentation'" class="p-4">
					<!-- Documentation -->
					<MetaFieldDocumentation
						title="Documentation"
						:value="toolMetadata.documentation"
						field="documentation"
						n-cols="col-12"
						:increable="true"
					/>

					<!-- Topics -->
					<MetaFieldTopicOperation
						title="Topics / Domains of application"
						:value="toolMetadata.topics"
						field="topics"
						value-type=""
						n-cols="col-12"
						class="mr-auto mt-4"
						type-label="topic"
						:accepted-vocabularies="['EDAM']"
					/>

					<!-- Operations -->
					<MetaFieldTopicOperation
						title="Operations / Functions performed by the software"
						:value="toolMetadata.operations"
						field="operations"
						value-type=""
						n-cols="col-12"
						class="mr-auto mt-4"
						type-label="operation"
						:accepted-vocabularies="['EDAM']"
					/>
				</div>

				<!-- Content 3. Test data -->
				<div v-if="item.label == '3. Test data'" class="p-4">
					<div class="mt-0 d-flex flex-col justify-space-between">
						<!-- Test -->
						<MetaFieldURLField
							title="Test Data"
							:value="toolMetadata.test"
							field="test"
							value-type="string"
							n-cols="col-9"
							label="URL"
							:increasable="true"
						/>
					</div>
				</div>

				<!-- Content 4. Interoperability -->
				<div v-if="item.label == '4. Interoperability'" class="p-4">
					<div class="mt-0 d-flex flex-col justify-space-between">
						<!-- Input Data formats -->
						<MetaFieldFormat
							title="Input Data formats"
							:value="toolMetadata.input"
							field="input"
							value-type=""
							n-cols="col-12"
							class="mb-4"
							type-label="format"
							:accepted-vocabularies="['EDAM']"
						/>

						<!-- Output Data formats -->
						<MetaFieldFormat
							title="Output Data formats"
							:value="toolMetadata.output"
							field="output"
							value-type=""
							n-cols="col-12"
							class=""
							type-label="format"
							:accepted-vocabularies="['EDAM']"
						/>
					</div>
				</div>

				<!-- Content 5. Versioning -->
				<div v-if="item.label == '5. Versioning'" class="p-4">
					<div class="mt-0 d-flex flex-col justify-space-between">
						<!-- Repository -->
						<MetaFieldURLField
							title="Repository"
							:value="toolMetadata.repository"
							field="repository"
							value-type="string"
							n-cols="col-9"
							label="URL"
							:increasable="true"
						/>

						<!-- Version Control -->
						<div class="col-12 flex items-stretch">
							<div class="self-start ms-2">
								<UCheckbox
									v-if="toolMetadata.repository.length > 0"
									v-model="versionControl"
									color="primary"
									class="mt-3 mx-4 animated-checkbox"
								>
									<template #label>
										<span>Version Control is used to develop the software.</span>
									</template>
								</UCheckbox>
								<UIcon
									v-if="toolMetadata.repository.length > 0"
									name="i-heroicons-information-circle-20-solid"
									class="size-4 text-primaryOeb-500 ms-4 align-middle"
								/>
								<span v-if="toolMetadata.repository.length > 0" class="ms-1">
									Please check this box if any of the previous links corresponds to a repository
									that uses version control.
								</span>
							</div>
						</div>
					</div>
				</div>

				<!-- Content 6. Reproducibility -->
				<div v-if="item.label == '6. Reproducibility'" class="p-4">
					<div class="mt-2 row g-4">
						<!-- Dependencies -->
						<MetaFieldSimpleField
							title="Dependencies"
							:value="toolMetadata.dependencies"
							field="dependencies"
							value-type=""
							n-cols="col-md-6"
						/>

						<!-- Operating System -->
						<MetaFieldSimpleField
							title="Operating System"
							:value="toolMetadata.os"
							field="os"
							value-type=""
							n-cols="col-md-6"
						/>
					</div>
				</div>

				<!-- Content 7. Recognition -->
				<div v-if="item.label == '7. Recognition'" class="p-4">
					<div class="mt-0 d-flex flex-col justify-space-between">
						<!-- Publication -->
						<MetaFieldPublication
							title="Associated Publication"
							field="publication"
							:value="toolMetadata.publication"
							value-type=""
							n-cols="col-12"
							class="mb-4"
						/>
						<!-- Authors -->
						<MetaFieldAuthors
							title="Authors / Developers"
							:value="toolMetadata.authors"
							field="authors"
							class="my-2"
						/>
					</div>
				</div>
			</template>
		</UAccordion>
		<!-- Buttons -->
		<UAlert
			v-if="submissionError"
			color="error"
			variant="soft"
			:description="submissionError"
			class="mt-4"
		/>
		<div class="flex justify-between mt-4">
			<UButton
				variant="ghost"
				color="error"
				:disabled="isSubmitting"
				@click="stepperStore.cancelSteps"
			>
				Cancel
			</UButton>
			<div class="text-right">
				<UButton
					class="mr-2"
					color="neutral"
					variant="ghost"
					size="md"
					:disabled="isSubmitting"
					@click="goBack"
				>
					Back
				</UButton>

				<UButton
					class="bg-primaryOeb-500"
					variant="solid"
					size="md"
					:loading="isSubmitting"
					:disabled="isSubmitting"
					@click="submitMetadata"
				>
					{{ isSubmitting ? 'Preparing results…' : 'Continue' }}
				</UButton>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick, onMounted, provide, watch } from 'vue';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';
import { useResultStore } from '~~/stores/observatory/evaluation/results';
import { useStepperStore } from '~~/stores/observatory/evaluation/index';
import MetaField from './Metafield.vue';
import MetaCheckbox from './MetaCheckbox.vue';
import MetaTextArea from './MetaTextArea.vue';
import MetaFieldURLField from './MetaFieldURLField.vue';
import MetaFieldLicense from './MetaFieldLicense.vue';
import FormField from './FormField.vue';
import SelectorType from './SelectorType.vue';
import VersionCombo from './VersionCombo.vue';
import MetaFieldFormat from './MetaFieldFormat.vue';
import MetaRegistriesCombo from './MetaRegistriesCombo.vue';
import MetaFieldDocumentation from './MetaFieldDocumentation.vue';
import MetaFieldTopicOperation from './MetaFieldTopicOperation.vue';
import MetaFieldSimpleField from './MetaFieldSimpleField.vue';
import MetaFieldPublication from './MetaFieldPublication.vue';
import MetaFieldAuthors from './MetaFieldAuthors.vue';

import PanelHeader from './PanelHeader.vue';
import {
	entryKey,
	entryValidationKey,
	hasInvalidFormat,
	isEmptyEntry,
} from './metadataEntryValidation';

const metadataStore = useMetadataStore();
const resultsStore = useResultStore();
const stepperStore = useStepperStore();

const editor = ref<HTMLElement | null>(null);
const expandedPanel = ref<string | undefined>();
const addedEntries = reactive(new Set<string>());
const changedEntries = reactive(new Set<string>());
const showEntryErrors = ref(false);
let panelChange = 0;

const scrollToPanel = async (value: string | string[] | undefined) => {
	const change = ++panelChange;
	if (typeof value !== 'string') return;

	await nextTick();
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const closingContents = editor.value?.querySelectorAll<HTMLElement>(
		'.metadata-panel[data-state="closed"] [data-slot="content"][data-state="closed"]:not([hidden])'
	);
	if (!reducedMotion && closingContents?.length) {
		await Promise.all(
			Array.from(
				closingContents,
				(content) =>
					new Promise<void>((resolve) => {
						const finish = (event?: Event) => {
							if (event && event.target !== content) return;
							clearTimeout(timeout);
							content.removeEventListener('after-leave', finish);
							resolve();
						};
						const timeout = window.setTimeout(finish, 400);
						content.addEventListener('after-leave', finish);
					})
			)
		);
	}

	await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
	await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
	if (change !== panelChange) return;

	const openPanel = editor.value?.querySelector<HTMLElement>('.metadata-panel[data-state="open"]');
	openPanel?.scrollIntoView({
		behavior: reducedMotion ? 'instant' : 'smooth',
		block: 'start',
	});
};

const items = [
	{ label: '0. Identity' },
	{ label: '1. Accessibility / License' },
	{ label: '2. Documentation' },
	{ label: '3. Test data' },
	{ label: '4. Interoperability' },
	{ label: '5. Versioning' },
	{ label: '6. Reproducibility' },
	{ label: '7. Recognition' },
];
const versionControl = ref(false);
const isSubmitting = ref(false);
const submissionError = ref('');
const registries = [
	'Conda',
	'DockerHub',
	'PyPI',
	'CRAN',
	'Bioconductor',
	'SourceForge',
	'Galaxy Toolshed',
	'bio.tools',
	'npm',
	'CPAN',
	'RubyGems',
	'DockerHub',
	'BioContainers',
];
const eInfrastructures = ['Galaxy instance (free)'];
const metadataFieldNames = {
	identity: ['name', 'type', 'version', 'description', 'webpage'],
	accessibility: [
		'license',
		'registries',
		'e-infrastructures',
		'source code',
		'other download links',
		'registration not mandatory',
		'api library',
	],
	documentation: [
		'documentation',
		'topics / domains of application',
		'operations / functions performed by the tool',
	],
	testing: ['test data'],
	interoperability: ['input data formats', 'output data formats'],
	versioning: ['repository'],
	reproducibility: ['dependencies', 'operating system'],
	recognition: ['associated publication', 'authors / developers'],
};
const metadataFields = {
	identity: ['label', 'type', 'version', 'description', 'webpage'],
	accessibility: [
		'license',
		'registries',
		'e_infrastructures',
		'src',
		'links',
		'registration_not_mandatory',
		'api_lib',
	],
	documentation: ['documentation', 'topics', 'operations'],
	testing: ['test'],
	interoperability: ['input', 'output'],
	versioning: ['repository'],
	reproducibility: ['dependencies', 'os'],
	recognition: ['publication', 'authors'],
};

// Computed
const toolMetadata = computed(() => metadataStore.getToolMetadata);
const entryError = (field: string, id: number, value: unknown) => {
	const key = entryKey(field, id);
	if (addedEntries.has(key) && isEmptyEntry(field, value)) {
		return 'Enter a value or remove this empty entry.';
	}
	if (changedEntries.has(key) && hasInvalidFormat(field, value)) {
		return 'Enter a valid URL or email address.';
	}
	return undefined;
};
const invalidEntries = computed(() => {
	const invalid: { panel: number }[] = [];
	Object.values(metadataFields).forEach((fields, panel) => {
		for (const field of fields) {
			const entries = toolMetadata.value[field];
			if (!Array.isArray(entries)) continue;
			for (const entry of entries) {
				if (typeof entry?.id === 'number' && entryError(field, entry.id, entry.term)) {
					invalid.push({ panel });
				}
			}
		}
	});
	return invalid;
});

provide(entryValidationKey, (field, id, value) =>
	showEntryErrors.value && id !== undefined ? entryError(field, id, value) : undefined
);

metadataStore.$onAction(({ name, args, after }) => {
	const payload = args[0] as
		{ field?: string; index?: number; value?: { id?: number } } | undefined;
	const field = payload?.field;
	if (!field) return;
	if (name === 'addEntry') {
		after(() => {
			const entries = toolMetadata.value[field];
			const id = Array.isArray(entries) ? entries.at(-1)?.id : undefined;
			if (typeof id === 'number') addedEntries.add(entryKey(field, id));
		});
	} else if (name === 'changeEntry' && typeof payload.value?.id === 'number') {
		changedEntries.add(entryKey(field, payload.value.id));
	} else if (name === 'removeEntry' && typeof payload.index === 'number') {
		const entries = toolMetadata.value[field];
		const id = Array.isArray(entries) ? entries[payload.index]?.id : undefined;
		if (typeof id === 'number')
			after(() => {
				addedEntries.delete(entryKey(field, id));
				changedEntries.delete(entryKey(field, id));
			});
	}
});

watch(invalidEntries, (entries) => {
	if (!entries.length && submissionError.value === emptyEntryMessage) submissionError.value = '';
});

// Watch
watch(versionControl, (newVal) => {
	const payload = {
		field: 'version_control',
		value: newVal,
	};

	// Despachar acción al store
	metadataStore.changeBooleanEntry(payload);
});

// onMounted
onMounted(() => {
	// Populate vocabularies
	metadataStore.fetchVocabulariesItems();

	// Dispatch getting SPDX licenses
	metadataStore.fetchSPDXLicenses();

	// Set version control
	versionControl.value = initialVersionControl();
});

// Methods
const metadataKeys = Object.keys(metadataFields);
const emptyEntryMessage =
	'Complete or correct the highlighted entries, or remove them before continuing.';

const initialVersionControl = () => {
	if (toolMetadata.value.repository.length > 0) {
		const term = toolMetadata.value.repository[0].term;
		return /github|gitlab|bitbucket/.test(term);
	}
	return false;
};

const submitMetadata = async () => {
	if (isSubmitting.value) return;
	showEntryErrors.value = true;
	const firstEmptyEntry = invalidEntries.value[0];
	if (firstEmptyEntry) {
		submissionError.value = emptyEntryMessage;
		expandedPanel.value = String(firstEmptyEntry.panel);
		void scrollToPanel(expandedPanel.value);
		return;
	}
	isSubmitting.value = true;
	submissionError.value = '';
	try {
		metadataStore.submitVersionControl(versionControl.value);
		const results = await Promise.allSettled([
			resultsStore.evaluateToolByMetadata(toolMetadata.value),
			metadataStore.transformToJSONLD(),
			metadataStore.transformToCFF(),
		]);
		const errors = results.filter((result) => result.status === 'rejected');
		if (errors.length) {
			for (const error of errors)
				console.error('Failed to prepare evaluation results:', error.reason);
			submissionError.value = 'Results could not be prepared. Check the metadata and try again.';
			return;
		}
		stepperStore.completeStep(2);
	} catch (error) {
		console.error('Failed to prepare evaluation results:', error);
		submissionError.value = 'Results could not be prepared. Check the metadata and try again.';
	} finally {
		isSubmitting.value = false;
	}
};

const goBack = () => {
	metadataStore.updateLoadedMetadata(false);
	metadataStore.updateToolsMetadata({});
	const currentStepIndex = 2; // Actualiza con el índice del paso actual
	stepperStore.goBack(currentStepIndex);
};

const nameTextClass = () => {
	return ['text-body', 'mt-2'];
};
</script>

<style scoped>
.metadata-accordion :deep(.metadata-panel) {
	border: 1px solid #d1d5db;
	border-radius: 0.5rem;
	margin-bottom: 0.5rem;
	scroll-margin-top: 85px;
	transition:
		margin 180ms ease,
		border-color 180ms ease,
		box-shadow 180ms ease,
		border-radius 180ms ease;
}

.metadata-accordion :deep(button [class*='plus-circle-20-solid']) {
	color: var(--color-primary-500);
}

.metadata-accordion :deep(button:hover [class*='x-circle-20-solid']) {
	color: var(--color-red-600);
}

.metadata-accordion :deep(.metadata-panel[data-state='open']) {
	margin-block: 0.75rem;
	border-color: #9ca3af;
	background: white;
	overflow: hidden;
}

.metadata-accordion :deep(.metadata-panel[data-state='open'] [data-slot='header']) {
	border-bottom: 1px solid #e5e7eb;
}

.metadata-accordion :deep(button[data-slot='base'][aria-haspopup='listbox']) {
	min-height: 2.5rem;
	padding-inline: 0.75rem;
}

.metadata-accordion :deep(input[data-slot='base']) {
	min-height: 2.375rem;
}

.metadata-accordion :deep(.floatingLabel) {
	z-index: 1;
}

@media (max-width: 991px) {
	.metadata-accordion :deep(.row > [class*='col-']) {
		flex: 0 0 100%;
		max-width: 100%;
		margin-left: 0;
	}

	.metadata-accordion :deep(.row) {
		row-gap: 1rem;
	}

	.metadata-accordion :deep(.relative.w-full:has(> button[class*='right-'])) {
		padding-right: 3rem;
	}

	.metadata-accordion :deep(.relative.w-full > button[class*='right-']) {
		right: 0;
		margin: 0;
	}
}

@media (max-width: 767px) {
	.metadata-panel-status {
		display: none;
	}
}

@media (prefers-reduced-motion: reduce) {
	.metadata-accordion :deep([data-slot='content']) {
		animation: none !important;
	}
}
</style>
