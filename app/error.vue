<template>
	<div class="container min-vh-80 d-flex justify-content-center align-items-center error-page">
		<div class="row shadow p-3 mb-5 bg-white rounded m-5">
			<div class="col-12 col-sm-12 col-md-6">
				<h1 class="text-primaryOeb-500">{{ error?.statusCode }}</h1>
				<h2>Whoops!</h2>
				<p v-if="error?.statusCode === 404">
					{{ isToolRoute ? toolNotFound : pageNotFound }}
				</p>
				<p v-else>
					{{ otherError }}
				</p>
				<br />
				<UButton @click="handleError">Go back home</UButton>
				<UButton v-if="isToolRoute" class="ms-2" variant="outline" @click="handleToolError">
					Browse all tools
				</UButton>
				<SupportContact v-if="isToolRoute && error?.statusCode !== 404" area="Tools" class="mt-4" />
			</div>

			<div class="col-12 col-sm-12 col-md-6">
				<ToolNotFoundImg v-if="isToolRoute && error?.statusCode === 404" />
				<CommunityImg v-else />
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app';
import CommunityImg from '@/assets/images/illustrations/chart-person.svg?component';
import ToolNotFoundImg from '@/assets/images/illustrations/404.svg?component';
import SupportContact from '@/components/Common/SupportContact.vue';

defineProps({
	error: { type: Object as () => NuxtError, required: true },
});

const route = useRoute();
const isToolRoute = computed(() => route.path === '/tool' || route.path.startsWith('/tool/'));
const otherError = 'An error occurred';
const pageNotFound = 'Sorry to say, but it looks like this page does not exist.';
const toolNotFound = 'It seems you are trying to reach a software entry that does not exist.';

const handleError = () => clearError({ redirect: '/' });
const handleToolError = () => clearError({ redirect: '/tool' });
</script>

<style>
.min-vh-80 {
	min-height: 80vh;
}
.error-page svg {
	max-width: 400px;
	max-height: 350px;
}
</style>
