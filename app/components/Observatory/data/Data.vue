<template>
	<div>
		<ObservatoryFailure v-if="allFailed" />
		<div v-show="!allFailed" class="content p-4">
			<div class="row my-4">
				<h3 class="fw-bold">Data integration at the Software Observatory</h3>
			</div>

			<!-- collectionSelector -->
			<div class="row mt-4">
				<div class="col-2"></div>
				<div class="col-8">
					<collectionSelector />
				</div>
				<div class="col-2"></div>
			</div>

			<!-- MainCards -->
			<div class="bg-neutral-100 my-4">
				<MainCards />
			</div>

			<!-- Plots -->
			<div class="row justify-center mt-4">
				<!-- 1  -->
				<div class="col-12">
					<div
						class="my-4 p-4 max-full min-w-0 overflow-hidden bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
					>
						<h5 class="text-center mt-6 mb-4 text-2xl font-semibold">
							Consolidated Research Software (meta)data
						</h5>
						<div class="row">
							<div class="col-lg-9 col-12">
								<!-- v-if -->
								<PlotFailure v-if="store.errors.features" all-failed @retry="store.getFeatures()" />
								<template v-else-if="store.unLoaded.features">
									<USkeleton class="h-52 mb-3 mx-10" />
									<USkeleton class="h-7 w-80 rounded-xl mb-5 mx-10" />
								</template>
								<PlotOverview v-else />
							</div>
							<div class="col-lg-3 col-12">
								<p class="m3-2">
									<span class="text-primaryOeb-600 text-base"
										>Features obtained from the different software metadata sources and total number
										of software for which each feature exists in the dataset.
									</span>
								</p>
								<p class="mb-5">
									Colored dots indicate the presence of each metadata feature in the corresponding
									source. <br />
									Bars represent the actual number of retrieved metadata records per feature.
									Differences in counts reflect variation in the completeness of metadata
									annotations across sources.
								</p>
							</div>
						</div>
					</div>
				</div>

				<!-- 2 -->
				<div class="col-12">
					<div
						class="my-4 p-4 max-full bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
					>
						<h5 class="text-center mt-6 mb-4 text-2xl font-semibold">Coverage</h5>
						<div class="row">
							<div class="col-lg-8 col-12 min-w-0">
								<!-- v-if -->
								<PlotFailure
									v-if="store.errors.coverageSources"
									all-failed
									@retry="store.getCoverageSources()"
								/>
								<template v-else-if="store.unLoaded.coverageSources">
									<USkeleton class="h-52 mb-3 mx-10" />
									<USkeleton class="h-7 w-80 rounded-xl mb-5 mx-10" />
								</template>
								<!-- v-else -->
								<PlotSources v-else :small="isSmallViewport" />
							</div>
							<div class="col-lg-3 col-12">
								<p class="mb-2">
									<span class="text-primaryOeb-600 text-base"
										>Cumulative distribution of the number of sources in which metadata for
										individual software are found (yellow).</span
									>
								</p>
								<p class="mb-5">
									The stacked bars show the contribution of each source to the total number of
									software metadata records. Sources used to discover software and build the initial
									metadata collection are shown in shades of green, while those used to enrich this
									collection are shown in shades of red. OpenEBench is an exception: although it
									belongs to the latter group, it is also displayed in red.
								</p>
							</div>
						</div>
					</div>
				</div>

				<!-- 3 -->
				<div class="col-12 col-lg-6 d-flex">
					<div
						class="pb-5 my-4 p-4 w-100 min-w-0 overflow-hidden bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700 d-flex flex-column"
					>
						<h5 class="text-center mt-6 mb-4 text-2xl font-semibold">(Meta)data completeness</h5>
						<div class="row flex-grow-1">
							<div class="col-12">
								<PlotFailure
									v-if="store.errors.completeness"
									all-failed
									@retry="store.getCompleteness()"
								/>
								<template v-else-if="store.unLoaded.completeness">
									<USkeleton class="h-52 mb-3 mx-10" />
									<USkeleton class="h-7 w-80 rounded-xl mb-5 mx-10" />
								</template>
								<CompletenessPlot v-else />
							</div>
							<div class="col-12 flex-grow-1">
								<p class="mb-2 mt-2">
									<span class="text-primaryOeb-600 text-base"
										>Distribution of number of features collected on individual software.</span
									>
								</p>
								<p class="mb-2">
									The higher the number of features for a software, the more information gathered
									about that software.
								</p>
							</div>
						</div>
					</div>
				</div>

				<!-- 4 -->
				<div class="col-12 col-lg-6 d-flex">
					<div
						class="pb-5 my-4 p-4 w-100 min-w-0 overflow-hidden bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700 d-flex flex-column"
					>
						<h5 class="text-center mt-6 mb-4 text-2xl font-semibold">Types of software</h5>
						<div class="row flex-grow-1">
							<div class="col-12">
								<PlotFailure v-if="store.errors.types" all-failed @retry="store.getTypes()" />
								<template v-else-if="store.unLoaded.types">
									<USkeleton class="h-52 mb-3 mx-10" />
									<USkeleton class="h-7 w-80 rounded-xl mb-5 mx-10" />
								</template>
								<PlotTypes v-else />
							</div>
							<div class="col-12 flex-grow-1">
								<p class="mb-2 mt-2">
									<span class="text-primaryOeb-600 text-base"
										>Distribution of the types of software in the collection.</span
									>
								</p>
								<p class="mb-2">
									Research Software may be implemented or accessed in different ways via web
									interface, REST API, command line, workflow, etc.
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useData } from '~~/stores/observatory/data.js';
import collectionSelector from '@/components/Observatory/CollectionSelector.vue';
import MainCards from './CountCards/MainCards.vue';
import PlotOverview from './PlotOverview.vue';
import PlotSources from './PlotSources.vue';
import PlotTypes from './PlotTypes.vue';
import CompletenessPlot from './CompletenessPlot.vue';
import ObservatoryFailure from '@/components/Observatory/ObservatoryFailure.vue';
import PlotFailure from '@/components/Observatory/PlotFailure.vue';

// Store Data
const store = useData();
const requestKeys = [
	'countsPerSource',
	'totalCount',
	'features',
	'coverageSources',
	'completeness',
	'types',
];
const allFailed = computed(() => requestKeys.every((key) => store.errors[key]));

store.getCountsPerSource();
store.getTotalCount();
store.getFeatures();
store.getCoverageSources();
store.getCompleteness();
store.getTypes();

const isSmallViewport = ref(false);
const checkViewportSize = () => {
	isSmallViewport.value = window.innerWidth <= 600;
};
onMounted(() => {
	checkViewportSize();
	window.addEventListener('resize', checkViewportSize);
});

onUnmounted(() => {
	window.removeEventListener('resize', checkViewportSize);
});
</script>

<style scoped>
.content {
	margin-top: 20px;
}

.illustration5 {
	width: 80%;
}

p {
	line-height: 22px;
}
</style>
