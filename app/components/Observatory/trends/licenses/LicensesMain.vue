<template>
	<div class="relative">
		<!-- Options Button -->
		<PlotWOptions class="copy-icon" :items="dialogItems" :current-collection="current_collection" />

		<!-- Licensing Header -->
		<div class="text-center mt-4">
			<h6 class="text-2xl font-semibold mt-6 mb-4">Licensing</h6>
			<p class="text-sm text-gray-700">
				Licensing is one of the most crucial features of a piece of software, determining both its
				<span class="highlight">Accessibility</span> and <span class="highlight">Reusability</span>.
			</p>
		</div>

		<!-- Visualizations -->
		<PlotFailure
			v-if="store.errors.licensesSunburst && store.errors.licensesOpenSource"
			class="mt-4"
			all-failed
			@retry="retryLicenses"
		/>
		<div v-else class="grid grid-cols-12 gap-6 mt-6 pt-3 pb-4">
			<!-- Sunburst Chart -->
			<div class="col-span-4 flex justify-center items-center">
				<PlotFailure v-if="store.errors.licensesSunburst" @retry="store.getLicensesSunburst()" />
				<div v-else-if="isLicensesSunburstLoading" class="w-full">
					<USkeleton class="h-52 mx-10" />
				</div>
				<Suspense v-else>
					<PlotLicensesPie
						:labels="sunburstLabels"
						:parents="sunburstParents"
						:values="sunburstValues"
						:text="sunburstText"
					/>
					<template #fallback><USkeleton class="h-52 w-full mx-10" /></template>
				</Suspense>
			</div>

			<!-- Bar Chart -->
			<div class="col-span-8 flex justify-center items-center">
				<PlotFailure
					v-if="store.errors.licensesOpenSource"
					@retry="store.getLicensesOpenSource()"
				/>
				<div v-else-if="isLicensesOpenSourceLoading" class="w-full">
					<USkeleton class="h-52 mx-10" />
				</div>
				<Suspense v-else>
					<PlotLicensesBars
						:counts-permissive="countsPermissive"
						:licenses-permissive="licensesPermissive"
						:counts-copyleft="countsCopyleft"
						:licenses-copyleft="licensesCopyleft"
						:counts-data="countsData"
						:licenses-data="licensesData"
					/>
					<template #fallback><USkeleton class="h-52 w-full mx-10" /></template>
				</Suspense>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { onBeforeMount, computed, defineAsyncComponent } from 'vue';
import { useTrends } from '~~/stores/observatory/trends';
import { useObservatory } from '~~/stores/observatory/index.js';
import PlotWOptions from '~/components/Observatory/PlotWOptions.vue';
import PlotFailure from '@/components/Observatory/PlotFailure.vue';
import { embedCodes } from '~/components/Observatory/visualizations/embedCodes.js';

const PlotLicensesPie = defineAsyncComponent(() => import('./PlotLicensesPie.vue'));
const PlotLicensesBars = defineAsyncComponent(() => import('./PlotLicensesBars.vue'));

// Store
const store = useTrends();
const observatoryStore = useObservatory();
const dialogItems = [embedCodes.licensesPie, embedCodes.licensesBar];

// Computed Properties
const current_collection = computed(() => observatoryStore.currentCollection);

const sunburstLabels = computed(() => store.LicensesSunburst.data.ids);
const sunburstParents = computed(() => store.LicensesSunburst.data.parents);
const sunburstValues = computed(() => store.LicensesSunburst.data.v || []);
const sunburstText = computed(() => store.LicensesSunburst.data.text || []);

const countsPermissive = computed(() => store.LicensesOpenSource.data.counts_permissive || []);
const licensesPermissive = computed(() => store.LicensesOpenSource.data.licenses_permissive || []);
const countsCopyleft = computed(() => store.LicensesOpenSource.data.counts_copyleft || []);
const licensesCopyleft = computed(() => store.LicensesOpenSource.data.licenses_copyleft || []);
const countsData = computed(() => store.LicensesOpenSource.data.counts_data || []);
const licensesData = computed(() => store.LicensesOpenSource.data.licenses_data || []);

// Loading States
const isLicensesSunburstLoading = computed(() => store.Loaded.licensesSunburst);
const isLicensesOpenSourceLoading = computed(() => store.Loaded.licensesOpenSource);

function retryLicenses() {
	void store.getLicensesSunburst();
	void store.getLicensesOpenSource();
}

// Fetch Data on Mount
onBeforeMount(async () => {
	await store.getLicensesSunburst();
	await store.getLicensesOpenSource();
});
</script>

<style scoped>
.card-content {
	font-size: 0.9em !important;
}

.copy-icon {
	position: absolute;
	top: 5px;
	right: 10px;
}

.highlight {
	color: #001752f8;
	font-weight: 500;
}
</style>
