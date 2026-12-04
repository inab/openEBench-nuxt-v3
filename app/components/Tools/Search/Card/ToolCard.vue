<template>
	<div class="tool-card-row">
		<article class="tool-card">
			<div class="tool-card__heading">
				<div>
					<h3>
						<NuxtLink
							:to="{
								path: `/tool/${encodeURIComponent(tool.id)}`,
								query: searchQuery ? { ...searchQuery, fromSearch: '1' } : undefined,
							}"
							>{{ tool.label }}</NuxtLink
						>
					</h3>
					<span v-if="tool.name && tool.name !== tool.label" class="tool-card__name">
						{{ tool.name }}
					</span>
				</div>
				<div class="tool-card__types">
					<ChipType v-for="type in tool.type" :key="type" :type="type" />
				</div>
			</div>
			<p v-if="tool.description" class="tool-card__description">
				{{ visibleDescription }}
				<button
					v-if="tool.description.length > 300"
					type="button"
					class="tool-card__description-toggle"
					:aria-expanded="descriptionExpanded"
					@click="descriptionExpanded = !descriptionExpanded"
				>
					{{ descriptionExpanded ? 'less' : 'more' }}
				</button>
			</p>
			<div v-for="group in termGroups" :key="group.label" class="tool-card__terms">
				<LinkChipTopicOperation
					v-for="(term, index) in group.items.slice(0, expanded[group.label] ? undefined : 6)"
					:key="`${term.term}-${index}`"
					:uri="safeUrl(term.uri)"
					:text="term.term || ''"
					:icon="group.icon"
					:attach="false"
				/>
				<button
					v-if="group.items.length > 6"
					type="button"
					class="tool-card__more"
					:aria-expanded="!!expanded[group.label]"
					@click="expanded[group.label] = !expanded[group.label]"
				>
					{{ expanded[group.label] ? 'Show less' : `+${group.items.length - 6} more` }}
				</button>
			</div>
			<div class="tool-card__links">
				<template v-for="(license, index) in tool.license" :key="`license-${index}`">
					<a
						v-if="license.name && safeUrl(license.url)"
						:href="safeUrl(license.url)"
						target="_blank"
						rel="noopener noreferrer"
						>{{ license.name }}</a
					>
					<span v-else-if="license.name">{{ license.name }}</span>
				</template>
				<a
					v-for="(url, source) in tool.sourcesLabels"
					v-show="safeUrl(url)"
					:key="source"
					:href="safeUrl(url)"
					target="_blank"
					rel="noopener noreferrer"
					>{{ source }}</a
				>
				<a
					v-if="safeUrl(tool.webpage)"
					:href="safeUrl(tool.webpage)"
					target="_blank"
					rel="noopener noreferrer"
				>
					Homepage
				</a>
				<UTooltip v-if="publicationUrl" :text="publicationDescription">
					<a :href="publicationUrl" target="_blank" rel="noopener noreferrer">
						{{ tool.publications.length > 1 ? 'Latest publication' : 'Publication' }}
					</a>
				</UTooltip>
				<NuxtLink
					v-if="tool.publications.length > 1"
					:to="{
						path: `/tool/${encodeURIComponent(tool.id)}`,
						query: searchQuery ? { ...searchQuery, fromSearch: '1' } : undefined,
						hash: '#citation',
					}"
					:title="`See ${tool.publications.length - 1} more publications`"
				>
					Other publications
				</NuxtLink>
			</div>
		</article>
		<FairIndicator v-if="tool.fairsoft" :fairsoft="tool.fairsoft" :name="tool.label" />
	</div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import type { LocationQuery } from 'vue-router';
import ChipType from './ChipType.vue';
import LinkChipTopicOperation from './LinkChipTopicOperation.vue';
import FairIndicator from './FairIndicator.vue';
import type { ToolCard } from '~~/stores/tool';

const props = defineProps<{ tool: ToolCard; searchQuery?: LocationQuery }>();
const expanded = reactive<Record<string, boolean>>({});
const descriptionExpanded = ref(false);
const visibleDescription = computed(() =>
	!descriptionExpanded.value && props.tool.description.length > 300
		? `${props.tool.description.slice(0, 300).trimEnd()}...`
		: props.tool.description
);
const termGroups = computed(() => [
	{ label: 'Topics', items: props.tool.topics, icon: 'i-mdi-label-multiple' },
	{ label: 'Operations', items: props.tool.operations, icon: 'i-mdi-cog' },
]);

function safeUrl(value?: string) {
	if (!value) return '';
	try {
		const url = new URL(value);
		return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
	} catch {
		return '';
	}
}

const latestPublication = computed(
	() => [...props.tool.publications].sort((a, b) => Number(b.year || 0) - Number(a.year || 0))[0]
);
const publicationDescription = computed(() => {
	const publication = latestPublication.value;
	return [publication?.title, publication?.year, publication?.doi && `DOI: ${publication.doi}`]
		.filter(Boolean)
		.join(' · ');
});
const publicationUrl = computed(() => {
	const publication = latestPublication.value;
	if (publication?.doi)
		return `https://doi.org/${encodeURIComponent(publication.doi).replace(/%2F/gi, '/')}`;
	if (publication?.pmcid)
		return `https://pmc.ncbi.nlm.nih.gov/articles/${encodeURIComponent(publication.pmcid)}/`;
	if (publication?.pmid)
		return `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(publication.pmid)}/`;
	if (publication?.title)
		return `https://www.google.com/search?q=${encodeURIComponent(publication.title)}`;
	return '';
});
</script>

<style scoped>
.tool-card-row {
	display: flex;
	align-items: flex-start;
	position: relative;
}
.tool-card {
	flex: 1;
	min-width: 0;
	border: 1px solid #dce3ea;
	border-radius: 0.6rem;
	padding: 1.15rem;
	background: white;
	box-shadow: 0 2px 6px rgb(0 0 0 / 5%);
}
.tool-card__heading {
	display: flex;
	justify-content: space-between;
	gap: 1rem;
	flex-wrap: wrap;
}
.tool-card__heading h3 {
	display: inline;
	font-size: 1.1rem;
	font-weight: 700;
}
.tool-card__heading a {
	color: #0b579f;
	text-decoration: none;
}
.tool-card__heading a:hover {
	text-decoration: underline;
}
.tool-card__name {
	color: #687582;
	font-size: 0.85rem;
	font-style: italic;
	margin-left: 0.5rem;
}
.tool-card__types {
	display: flex;
	gap: 0.25rem;
	flex-wrap: wrap;
}
.tool-card__description {
	margin: 0.6rem 0;
	color: #424d58;
	font-size: 0.9rem;
}
.tool-card__description-toggle {
	color: #0b579f;
	text-decoration: underline;
}
.tool-card__terms {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
}
.tool-card__more {
	display: inline-flex;
	align-items: center;
	margin: 0.25rem 0.25rem 0 0;
	padding: 0.3rem 0.35rem;
	border: 1px solid #0b579f;
	border-radius: 0.25rem;
	background: #f1f3f5;
	color: #0b579f;
	font-size: 0.8rem;
	line-height: 1.25rem;
	cursor: pointer;
}
.tool-card__more:hover {
	background: #e0eaf3;
}
.tool-card__more:focus-visible {
	outline: 2px solid #0b579f;
	outline-offset: 2px;
}
.tool-card__links {
	display: flex;
	flex-wrap: wrap;
	gap: 0.4rem;
	margin-top: 0.65rem;
}
.tool-card__links a,
.tool-card__links span {
	background: #f1f3f5;
	border-radius: 1rem;
	padding: 0.25rem 0.65rem;
	font-size: 0.8rem;
	color: #34495e;
	text-decoration: none;
}
.tool-card__links a:hover {
	text-decoration: underline;
}
@media (min-width: 992px) {
	.tool-card-row :deep(.fair-indicator) {
		position: absolute;
		left: 100%;
		top: 0;
	}
}
</style>
