<template>
	<div>
		<BreadcrumbsBar :breadcrumbs-array="breadcrumbs" />

		<div class="container">
			<div class="overflow-x-auto mb-2">
				<UTabs
					:items="tabsItems"
					:model-value="String(activeTabIndex)"
					:content="false"
					class="w-full min-w-max oeb-tabs"
					@update:model-value="setActiveTab"
				/>
			</div>

			<!-- Tab Contents -->
			<div class="custom-tab">
				<div v-if="showTabLoading" class="tab-loading" role="status" aria-live="polite">
					<span class="sr-only">Loading {{ tabsItems[activeTabIndex]?.label }}...</span>
					<USkeleton class="h-8 w-64 max-w-full mb-4" />
					<USkeleton class="h-4 w-full mb-2" />
					<USkeleton class="h-4 w-3/4 mb-8" />
					<USkeleton class="h-48 w-full" />
				</div>
				<div v-else-if="tabLoadError" class="tab-loading" role="alert">
					<span>Could not load this section.</span>
					<UButton variant="outline" @click="loadTab(activeTabIndex)">Try again</UButton>
				</div>
				<component
					:is="currentTabComponent"
					v-else-if="currentTabComponent"
					:class="{ 'tab-content-enter': loadedTabIndex === 1 || loadedTabIndex === 2 }"
				/>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, watch, shallowRef, onBeforeUnmount, type Component } from 'vue';
import { useRoute, useRouter } from 'nuxt/app';
import tabsItems from '@/components/Header/HeaderMenu/subMenuEntriesObservatory.js';
import BreadcrumbsBar from '@/components/Common/BreadcrumbsBar.vue';
import { activeTabIndex } from '@/components/Common/state.js';

definePageMeta({ key: 'observatory-section' });

const route = useRoute();
const router = useRouter();

const tabLoaders = [
	() => import('@/components/Observatory/Overview.vue'),
	() => import('@/components/Observatory/trends/Trends.vue'),
	() => import('@/components/Observatory/fairness/FAIRness.vue'),
	() => import('@/components/Observatory/evaluation/Evaluation.vue'),
	() => import('@/components/Observatory/data/Data.vue'),
];
const currentTabComponent = shallowRef<Component | null>(null);
const loadedTabIndex = ref<number | null>(null);
const showTabLoading = ref(false);
const tabLoadError = ref(false);
let loadSequence = 0;
let loadingTimer: ReturnType<typeof setTimeout> | undefined;

async function loadTab(index: number) {
	const sequence = ++loadSequence;
	clearTimeout(loadingTimer);
	tabLoadError.value = false;
	if (!showTabLoading.value) {
		loadingTimer = setTimeout(() => {
			if (sequence === loadSequence) showTabLoading.value = true;
		}, 250);
	}

	try {
		const loader = tabLoaders[index];
		if (!loader) throw new Error(`Unknown Observatory tab: ${index}`);
		const component = await loader();
		if (sequence !== loadSequence) return;
		currentTabComponent.value = component.default;
		loadedTabIndex.value = index;
	} catch (error) {
		if (sequence !== loadSequence) return;
		console.error('Error loading Observatory section:', error);
		tabLoadError.value = true;
	} finally {
		if (sequence === loadSequence) {
			clearTimeout(loadingTimer);
			showTabLoading.value = false;
		}
	}
}

watch(activeTabIndex, loadTab, { immediate: true });
onBeforeUnmount(() => {
	loadSequence++;
	clearTimeout(loadingTimer);
});

// --- URL → Tab (cuando cambia la ruta)
watch(
	() => route.params.section,
	(section) => {
		const found = tabsItems.find((t) => t.path.split('/')[1] === section);

		if (found) {
			activeTabIndex.value = found.index;
		} else {
			router.replace('/observatory/Overview');
		}
	},
	{ immediate: true }
);

// --- Tab → URL (cuando cambia la tab)
watch(activeTabIndex, (newIndex) => {
	const selectedTab = tabsItems[newIndex];
	if (!selectedTab) {
		return;
	}
	const newRoute = `/${selectedTab.path}`;
	if (route.path !== newRoute) {
		router.replace(newRoute);
	}
});

watch(activeTabIndex, (newIndex) => {
	breadcrumbs.value = [
		{ label: 'Observatory', isActualRoute: true },
		{ label: tabsItems[newIndex]?.label || 'Default', isActualRoute: true },
	];
});

// Change tab
function setActiveTab(value: string | number) {
	const index = Number(value);
	if (tabsItems[index]) activeTabIndex.value = index;
}

// Breadcrumbs
const breadcrumbs = ref([
	{ label: 'Observatory', isActualRoute: true },
	{ label: tabsItems[activeTabIndex.value]?.label || 'Default', isActualRoute: true },
]);
</script>

<style scoped>
/* Tab container */
.custom-tab {
	border: 1px solid rgba(243, 244, 246);
	border-radius: 0.5rem;
}

.tab-loading {
	padding: 2rem;
	min-height: 24rem;
	color: var(--color-gray-500);
}
</style>
