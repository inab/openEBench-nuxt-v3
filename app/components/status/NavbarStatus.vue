<template>
	<div class="nav-link flex md:inline-flex items-center hover:bg-gray-50 space-x-2">
		<div class="">
			<NuxtLink v-if="globalStatus" to="/status/" title="Server status is OK">
				<span class="status-ok" alt="Server status is OK"
					><font-awesome-icon :icon="['fas', 'signal']"
				/></span>
			</NuxtLink>
			<NuxtLink v-else to="/status/" title="There is an error in some service">
				<span class="status-error" alt="Server status error"
					><font-awesome-icon :icon="['fas', 'signal']"
				/></span>
			</NuxtLink>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, type Ref } from 'vue';

const runtimeConfig = useRuntimeConfig();
const observatoryUrl = `${runtimeConfig.public.OBSERVATORY_API_URL}`;

const isVreServicesUp = ref<boolean | null>(null);
const isScientificServicesUp = ref<boolean | null>(null);
const isKeycloakServiceUp = ref<boolean | null>(null);
const isObservatoryServiceUp = ref<boolean | null>(null);

const globalStatus = computed(() => {
	if (
		isVreServicesUp.value &&
		isScientificServicesUp.value &&
		isKeycloakServiceUp.value &&
		isObservatoryServiceUp.value
	) {
		return true;
	}
	return false;
});

const checkServerService = async (service: string, target: Ref<boolean | null>) => {
	try {
		const data = await $fetch<{ up: boolean }>(`/api/status/${service}`);
		target.value = data.up === true;
	} catch {
		target.value = false;
	}
};

const checkVreServices = () => checkServerService('vre', isVreServicesUp);
const checkScientificServices = () => checkServerService('scientific', isScientificServicesUp);
const checkKeycloakServices = () => checkServerService('keycloak', isKeycloakServiceUp);

const checkObservatoryServices = async () => {
	return fetch(`${observatoryUrl}/stats/tools/count_total`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
		},
	})
		.then(async (response) => {
			const text = await response.json();
			isObservatoryServiceUp.value = response.ok && text.length > 0;
		})
		.catch((error) => {
			console.log('Observatory error: ', error);
			return false;
		});
};

onMounted(() => {
	checkVreServices();
	checkScientificServices();
	checkObservatoryServices();
	checkKeycloakServices();
});
</script>

<style scoped lang="scss">
.status-ok {
	color: #a0c878;
}
.status-error {
	color: #e52020;
	animation: pulseanim 1.7s 3 ease-in-out;
}
@keyframes pulseanim {
	0% {
		transform: scale(0);
		opacity: 0.8;
	}
	100% {
		transform: scale(1);
		opacity: 0;
	}
}
</style>
