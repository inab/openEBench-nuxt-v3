<template>
	<NoDataAvailableCard
		description="Observatory data could not be loaded."
		contact-support
		support-area="Observatory"
	>
		<template #actions>
			<UButton class="mt-4" @click="router.go(0)">Try again</UButton>
		</template>
	</NoDataAvailableCard>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import NoDataAvailableCard from '@/layouts/noDataAvailableCard.vue';

const router = useRouter();
</script>
