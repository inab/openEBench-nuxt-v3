import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProjectSummaryEditor from '@/components/Dashboard/entries/ProjectSummaryEditor.vue';

const editorState = { currentData: null as string | null };

const editorStub = {
	props: ['modelValue', 'disabled', 'editor', 'config'],
	emits: ['update:modelValue', 'ready'],
	mounted() {
		this.$emit('ready', { getData: () => editorState.currentData ?? this.modelValue });
	},
	template:
		'<textarea :value="modelValue" :disabled="disabled" @input="$emit(\'update:modelValue\', $event.target.value)" />',
};

describe('project summary editor', () => {
	afterEach(() => {
		editorState.currentData = null;
		vi.unstubAllGlobals();
	});

	it('saves Markdown as a data URL while preserving other metadata', async () => {
		const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 200 })));
		vi.stubGlobal('fetch', fetchMock);
		const wrapper = mount(ProjectSummaryEditor, {
			props: {
				id: 'OEBC1',
				metadata: {
					'project:summary': 'data:text/markdown,old',
					project_summary: 'old',
					other: 42,
				},
				token: 'test-token',
				canEdit: true,
			},
			global: {
				stubs: {
					CKEditor: editorStub,
					UButton: {
						emits: ['click'],
						template: '<button @click="$emit(\'click\')"><slot /></button>',
					},
					UAlert: { props: ['description'], template: '<div>{{ description }}</div>' },
				},
			},
		});
		await wrapper.get('textarea').setValue('# New summary\nCafé');
		await wrapper.findAll('button').at(-1)!.trigger('click');
		await vi.waitFor(() => expect(wrapper.text()).toContain('Summary saved.'));
		const payload = JSON.parse(fetchMock.mock.calls[0]![1].body);
		expect(payload._metadata).toEqual({
			'project:summary': `data:text/markdown;charset=utf-8,${encodeURIComponent('# New summary\nCafé')}`,
			other: 42,
		});
		expect(wrapper.emitted('saved')).toEqual([['# New summary\nCafé']]);
	});

	it('shows an error when the save fails', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 403 })));
		const wrapper = mount(ProjectSummaryEditor, {
			props: { id: 'OEBC1', metadata: {}, token: 'test-token', canEdit: true },
			global: {
				stubs: {
					CKEditor: editorStub,
					UButton: {
						emits: ['click'],
						template: '<button @click="$emit(\'click\')"><slot /></button>',
					},
					UAlert: { props: ['description'], template: '<div>{{ description }}</div>' },
				},
			},
		});
		await wrapper.findAll('button').at(-1)!.trigger('click');
		await vi.waitFor(() => expect(wrapper.text()).toContain('could not be saved'));
	});

	it('saves the latest editor data even before the debounced model update', async () => {
		const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 200 })));
		vi.stubGlobal('fetch', fetchMock);
		const wrapper = mount(ProjectSummaryEditor, {
			props: { id: 'OEBC1', metadata: { project_summary: 'old' }, token: 'token', canEdit: true },
			global: {
				stubs: {
					CKEditor: editorStub,
					UButton: {
						emits: ['click'],
						template: '<button @click="$emit(\'click\')"><slot /></button>',
					},
				},
			},
		});
		editorState.currentData = '**Latest**';
		await wrapper.findAll('button').at(-1)!.trigger('click');
		await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
		const payload = JSON.parse(fetchMock.mock.calls[0]![1].body);
		expect(payload._metadata['project:summary']).toBe(
			`data:text/markdown;charset=utf-8,${encodeURIComponent('**Latest**')}`
		);
	});

	it('lets users edit advanced Markdown directly without visual conversion', async () => {
		const wrapper = mount(ProjectSummaryEditor, {
			props: {
				id: 'OEBC1',
				metadata: { project_summary: '<custom>original</custom>' },
				token: '',
				canEdit: true,
			},
			global: { stubs: { CKEditor: editorStub } },
		});
		await wrapper.findAll('button').at(0)!.trigger('click');
		const source = wrapper.get('textarea');
		expect((source.element as HTMLTextAreaElement).value).toBe('<custom>original</custom>');
		await source.setValue('<custom>edited</custom>');
		await wrapper.findAll('button').at(0)!.trigger('click');
		expect((wrapper.get('textarea').element as HTMLTextAreaElement).value).toBe(
			'<custom>edited</custom>'
		);
	});

	it('shows the existing summary read-only when editing is not allowed', () => {
		const wrapper = mount(ProjectSummaryEditor, {
			props: {
				id: 'OEBC1',
				metadata: { project_summary: '# Existing summary' },
				token: '',
				canEdit: false,
			},
			global: { stubs: { CKEditor: editorStub } },
		});
		expect((wrapper.get('textarea').element as HTMLTextAreaElement).value).toBe(
			'# Existing summary'
		);
		expect(wrapper.get('textarea').attributes('disabled')).toBeDefined();
		expect(wrapper.find('button').exists()).toBe(false);
	});

	it('rejects malformed success responses', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
		const wrapper = mount(ProjectSummaryEditor, {
			props: { id: 'OEBC1', metadata: {}, token: 'test-token', canEdit: true },
			global: {
				stubs: {
					CKEditor: editorStub,
					UButton: {
						emits: ['click'],
						template: '<button @click="$emit(\'click\')"><slot /></button>',
					},
					UAlert: { props: ['description'], template: '<div>{{ description }}</div>' },
				},
			},
		});
		await wrapper.findAll('button').at(-1)!.trigger('click');
		await vi.waitFor(() => expect(wrapper.text()).toContain('could not be saved'));
		expect(wrapper.emitted('saved')).toBeUndefined();
	});
});
