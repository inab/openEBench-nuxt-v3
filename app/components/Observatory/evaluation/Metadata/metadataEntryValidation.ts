import type { InjectionKey } from 'vue';

export type EntryValidation = (
	field: string,
	id: number | undefined,
	value: unknown
) => string | undefined;

export const entryValidationKey: InjectionKey<EntryValidation> = Symbol(
	'metadata-entry-validation'
);

const meaningfulProperties: Record<string, string[]> = {
	license: ['name', 'url'],
	documentation: ['url'],
	topics: ['term', 'uri'],
	operations: ['term', 'uri'],
	input: ['term', 'uri'],
	output: ['term', 'uri'],
	publication: ['title', 'year', 'doi', 'pmid', 'pmcid'],
	authors: ['name', 'email'],
};

export const entryKey = (field: string, id: number) => JSON.stringify([field, id]);

export function isEmptyEntry(field: string, value: unknown): boolean {
	if (typeof value === 'string') return value.trim().length === 0;
	if (value === null || value === undefined) return true;
	if (typeof value !== 'object') return false;

	const properties = meaningfulProperties[field];
	if (!properties) return false;
	const record = value as Record<string, unknown>;
	return !properties.some((key) => {
		const item = record[key];
		return typeof item === 'string' ? item.trim().length > 0 : item !== null && item !== undefined;
	});
}

export function hasInvalidFormat(field: string, value: unknown): boolean {
	const urlFields = ['webpage', 'src', 'links', 'test', 'repository'];
	let input: unknown;
	let pattern = /^(https?:\/\/)?([a-z\d.-]+)\.([a-z]{2,6})([/\w .-]*)*\/?$/;
	if (urlFields.includes(field)) {
		input = value;
	} else if (value && typeof value === 'object') {
		const record = value as Record<string, unknown>;
		if (field === 'documentation') input = record.url;
		else if (['topics', 'operations', 'input', 'output'].includes(field)) input = record.uri;
		else if (field === 'authors') {
			input = record.email;
			pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		}
	}
	return typeof input === 'string' && input.trim().length > 0 && !pattern.test(input);
}
