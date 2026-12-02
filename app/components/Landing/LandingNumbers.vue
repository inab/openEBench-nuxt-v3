<template>
	<div class="langing-numbers">
		<div class="container h-100">
			<div class="row h-100 align-items-center">
				<div class="col-12 col-sm-6 col-lg-3 mb-3 mb-lg-0 h-100">
					<AnimateNumber description="Communities" :number="communitiesCount" />
				</div>
				<div class="col-12 col-sm-6 col-lg-3 mb-3 mb-lg-0 h-100">
					<AnimateNumber description="Tools" :number="resourcesCount" />
				</div>
				<div class="col-12 col-sm-6 col-lg-3 mb-3 mb-lg-0 h-100">
					<AnimateNumber description="Project Spaces" :number="projectsCount" />
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useDashboard } from '~~/stores/dashboard.js';

import AnimateNumber from '~/components/Landing/AnimateNumber.vue';

const store = useDashboard();
store.getResourcesCount();
store.getCommunities();

const communitiesCount = computed(() => store.CommunitiesCount ?? null);
const resourcesCount = computed(() => store.ResourcesCount ?? null);
const projectsCount = computed(() => store.ProjectsCount ?? null);
</script>

<style scoped lang="scss">
.langing-numbers {
	min-height: 210px;
	color: white;
	background-image:
		linear-gradient(155deg, transparent 0 64%, #21a6e2 64% 80%, #6ccaf0 80%),
		linear-gradient(25deg, #ff916b 0 25%, #ff7040 25% 52%, #ee4b16 52%);
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;
	background-attachment: fixed;
	display: flex;
	align-items: center;

	.container {
		height: 100%;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		height: 100%;
	}

	.col {
		display: flex;
		justify-content: center;
		align-items: center;
		flex-direction: column;
		height: 100%;
	}
}
@media (max-width: 768px), (prefers-reduced-motion: reduce) {
	.langing-numbers {
		background-attachment: scroll;
	}
}
</style>
