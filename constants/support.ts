export const SUPPORT_EMAIL = 'openebench-support@bsc.es';

export function supportContext(name: string, affiliation: string) {
	return `My name is ${name.trim()}. My affiliation is ${affiliation.trim()}.`;
}

export function supportMailto(subject: string, body: string) {
	return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
