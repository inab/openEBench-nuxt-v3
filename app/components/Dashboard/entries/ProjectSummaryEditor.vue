<template>
	<div class="project-summary-editor">
		<CustomSubtitle text="Summary" />
		<div id="project-summary-label" class="block mb-2 font-semibold text-primaryOeb-500">
			Project summary
		</div>
		<div v-if="canEdit" class="mb-2 flex gap-2">
			<UButton
				type="button"
				color="neutral"
				variant="outline"
				size="sm"
				:disabled="saving"
				@click="toggleEditorMode"
			>
				{{ sourceMode ? 'Visual editor' : 'Markdown source' }}
			</UButton>
		</div>
		<ckeditor
			v-if="!sourceMode"
			v-model="summary"
			:editor="ClassicEditor"
			:config="editorConfig"
			:disabled="!canEdit || saving"
			@ready="onEditorReady"
		/>
		<textarea
			v-else
			v-model="summary"
			class="form-control w-full"
			rows="16"
			aria-labelledby="project-summary-label"
			:disabled="!canEdit || saving"
		/>
		<p v-if="canEdit" class="text-sm text-gray-500 mt-2">
			Use Markdown source to preserve advanced formatting not supported by the visual editor.
		</p>
		<p class="text-sm text-gray-500 mt-2">Markdown is displayed on the public project page.</p>
		<UAlert v-if="error" color="error" variant="soft" :description="error" class="mt-3" />
		<UAlert v-if="saved" color="success" variant="soft" description="Summary saved." class="mt-3" />
		<UButton v-if="canEdit" class="mt-3" :loading="saving" :disabled="saving" @click="save">
			Save summary
		</UButton>
	</div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import CustomSubtitle from '@/components/Common/CustomSubtitle.vue';
import { Ckeditor } from '@ckeditor/ckeditor5-vue';
import {
	ClassicEditor,
	Essentials,
	Paragraph,
	Bold,
	Italic,
	Underline,
	Strikethrough,
	Code,
	Indent,
	IndentBlock,
	List,
	Link,
	Table,
	TableToolbar,
	BlockQuote,
	CodeBlock,
	HorizontalLine,
	SpecialCharacters,
	SpecialCharactersEssentials,
	Heading,
	Markdown,
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';

const props = defineProps<{
	id: string;
	metadata: Record<string, unknown>;
	token: string;
	canEdit: boolean;
}>();

const emit = defineEmits<{
	saved: [summary: string];
}>();

const summary = ref('');
const sourceMode = ref(false);
let editorBaselineMarkdown = '';
let editorInstance: ClassicEditor | null = null;
let initialEditorData = '';
const editorConfig = {
	licenseKey: 'GPL',
	plugins: [
		Essentials,
		Paragraph,
		Bold,
		Italic,
		Underline,
		Strikethrough,
		Code,
		Indent,
		IndentBlock,
		List,
		Link,
		Table,
		TableToolbar,
		BlockQuote,
		CodeBlock,
		HorizontalLine,
		SpecialCharacters,
		SpecialCharactersEssentials,
		Heading,
		Markdown,
	],
	toolbar: [
		'undo',
		'redo',
		'|',
		'heading',
		'|',
		'bold',
		'italic',
		'underline',
		'strikethrough',
		'code',
		'|',
		'bulletedList',
		'numberedList',
		'|',
		'link',
		'insertTable',
		'blockQuote',
		'codeBlock',
		'horizontalLine',
		'specialCharacters',
	],
};
const saving = ref(false);
const error = ref('');
const saved = ref(false);
const runtimeConfig = useRuntimeConfig();

watch(
	() => props.metadata,
	(metadata) => {
		summary.value = typeof metadata.project_summary === 'string' ? metadata.project_summary : '';
		editorBaselineMarkdown = summary.value;
	},
	{ immediate: true }
);

function onEditorReady(editor: ClassicEditor) {
	editorInstance = editor;
	editorBaselineMarkdown = summary.value;
	initialEditorData = editor.getData();
}

function currentSummary() {
	if (sourceMode.value || !editorInstance) return summary.value;
	const editorData = editorInstance.getData();
	return editorData === initialEditorData ? editorBaselineMarkdown : editorData;
}

function toggleEditorMode() {
	summary.value = currentSummary();
	editorInstance = null;
	sourceMode.value = !sourceMode.value;
}

async function save() {
	saving.value = true;
	error.value = '';
	saved.value = false;
	try {
		const savedSummary = currentSummary();
		const metadata = { ...props.metadata };
		delete metadata.project_summary;
		metadata['project:summary'] =
			`data:text/markdown;charset=utf-8,${encodeURIComponent(savedSummary)}`;
		const response = await fetch(
			scientificServiceUrl(
				runtimeConfig.public.SCIENTIFIC_SERVICE_URL,
				`staged/Community/${encodeURIComponent(props.id)}`
			),
			{
				method: 'PATCH',
				headers: {
					Authorization: `Bearer ${props.token}`,
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ _metadata: metadata }),
			}
		);
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		const result: unknown = await response.json();
		if (
			typeof result !== 'object' ||
			result === null ||
			!('status' in result) ||
			typeof result.status !== 'number'
		) {
			throw new Error('Invalid save response');
		}
		if (result.status < 200 || result.status >= 300) throw new Error(`HTTP ${result.status}`);
		editorBaselineMarkdown = savedSummary;
		if (!sourceMode.value && editorInstance) initialEditorData = editorInstance.getData();
		emit('saved', savedSummary);
		saved.value = true;
	} catch (cause) {
		console.error('Failed to save project summary:', cause);
		error.value = 'The summary could not be saved. Please try again.';
	} finally {
		saving.value = false;
	}
}
</script>
