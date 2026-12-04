<template>
	<div>
		<ObservatoryFailure v-if="allFailed" />
		<!-- Main Content -->
		<div v-show="!allFailed" class="content p-4">
			<div class="row my-4">
				<h3 class="fw-bold mb-3">FAIRness Trends Analysis</h3>
				<p style="line-height: 1.9" class="mb-2 mt-0">
					Explore trends in key aspects to the FAIRness of research software.
				</p>
			</div>

			<!-- Collection Selector -->
			<div class="row mt-4">
				<div class="col-2"></div>
				<div class="col-8">
					<collectionSelector />
				</div>
				<div class="col-2"></div>
			</div>

			<!-- Licenses Section -->
			<div class="row mt-4">
				<div class="col-12">
					<div
						class="my-4 p-4 max-full bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
					>
						<LicensesMain />
					</div>
				</div>
			</div>

			<!-- Versioning & Version Control -->
			<div class="row justify-center mt-4 d-flex align-items-stretch">
				<div class="col-12 col-lg-5 d-flex">
					<div
						class="pb-5 my-4 p-4 w-100 bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
					>
						<VersioningMain />
					</div>
				</div>

				<div class="col-12 col-lg-7 d-flex">
					<div
						class="pb-5 my-4 p-4 w-100 bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
					>
						<VersionControl />
					</div>
				</div>
			</div>

			<!-- Publications Section -->
			<div class="row mt-4">
				<div class="col-12">
					<div
						class="my-4 p-4 max-full bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
					>
						<PublicationsMain />
					</div>
				</div>
			</div>

			<!-- Documentation Section -->
			<div class="row mt-4">
				<div class="col-12">
					<div
						class="my-4 p-4 max-full bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
					>
						<DocumentationMain />
					</div>
				</div>
			</div>

			<!-- Dependencies Section -->
			<div class="row mt-4">
				<div class="col-12">
					<div
						class="my-4 p-4 max-full bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
					>
						<DependenciesMain />
					</div>
				</div>
			</div>

			<!-- Formats Section -->
			<div class="row mt-4">
				<div class="col-12">
					<div
						class="my-4 p-4 max-full bg-white border border-gray-100 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700"
					>
						<FormatsMain />
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import collectionSelector from '@/components/Observatory/CollectionSelector.vue';
import LicensesMain from './licenses/LicensesMain.vue';
import VersioningMain from './versioning/VersioningMain.vue';
import VersionControl from './versionControl/VersionControl.vue';
import PublicationsMain from './publications/PublicationsMain.vue';
import DocumentationMain from './documentation/DocumentationMain.vue';
import DependenciesMain from './dependencies/DependenciesMain.vue';
import FormatsMain from './formats/FormatsMain.vue';
import { computed } from 'vue';
import { useTrends } from '~~/stores/observatory/trends';
import ObservatoryFailure from '@/components/Observatory/ObservatoryFailure.vue';

const trendsStore = useTrends();
const requestKeys = [
	'licensesSunburst',
	'licensesOpenSource',
	'semanticVersioning',
	'versionControlCount',
	'versionControlRepositories',
	'publications',
	'dependencies',
	'dependenciesCount',
	'documentation',
	'documentationCount',
	'inputFormats',
	'outputFormats',
	'formatsCount',
];
const allFailed = computed(() => requestKeys.every((key) => trendsStore.errors[key]));
</script>

<style scoped>
.content {
	margin-top: 20px;
}

.title {
	font-size: 1.5rem !important;
	font-weight: 400;
	line-height: 2rem;
	letter-spacing: normal !important;
}

.highlight-info {
	color: #0b579f;
	font-weight: 600;
}

.citation-article {
	font-size: 1rem !important;
}

a {
	color: #0b579f;
	text-decoration: none;
}

a:hover {
	text-decoration: underline;
	color: #6a98c4;
}
</style>
