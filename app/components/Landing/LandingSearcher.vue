<template>
	<div class="landing-searcher">
		<form class="container" role="search" @submit.prevent="handleSubmit">
			<div :title="availabilityMessage || undefined">
				<UInput
					v-model="searchValue"
					name="searchValue"
					placeholder="Search for individual tools"
					autocomplete="off"
					size="xl"
					aria-label="Search for individual tools"
					class="search-input"
					:disabled="availability !== 'available'"
					:aria-describedby="availabilityMessage ? 'landing-search-status' : undefined"
					:ui="{
						base: 'bg-white text-gray-900 shadow-none',
						leading: 'pointer-events-auto ps-3',
						trailing: 'pe-3',
					}"
				>
					<template #leading>
						<UButton
							type="submit"
							color="neutral"
							variant="link"
							icon="i-heroicons-magnifying-glass-20-solid"
							aria-label="Search tools"
							class="text-gray-500!"
							:disabled="availability !== 'available'"
						/>
					</template>
					<template #trailing>
						<UButton
							v-show="searchValue !== ''"
							color="neutral"
							variant="link"
							icon="i-heroicons-x-mark-20-solid"
							aria-label="Clear search"
							class="text-gray-400!"
							:disabled="availability !== 'available'"
							@click="searchValue = ''"
						/>
					</template>
				</UInput>
			</div>
			<div
				v-if="availabilityMessage"
				id="landing-search-status"
				class="search-status"
				role="status"
			>
				{{ availabilityMessage }}
				<button v-if="availability === 'error'" type="button" @click="checkAvailability">
					Try again
				</button>
			</div>
		</form>
	</div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useNuxtApp } from '#app';

const searchValue = ref('');
const router = useRouter();
const { $observatory } = useNuxtApp();
const availability = ref<'loading' | 'available' | 'empty' | 'error'>('loading');
const availabilityMessage = computed(() => {
	switch (availability.value) {
		case 'loading':
			return 'Checking tool availability...';
		case 'empty':
			return 'No tools are currently available to search.';
		case 'error':
			return 'Tool search is unavailable.';
		default:
			return '';
	}
});

async function checkAvailability() {
	availability.value = 'loading';
	try {
		const result = await $observatory<{ tools: unknown[]; total_tools: number }>(
			'/api/initial-search',
			{ method: 'GET', query: { page: 0 } }
		);
		if (
			!Array.isArray(result?.tools) ||
			!Number.isInteger(result.total_tools) ||
			result.total_tools < 0
		) {
			throw new Error('Invalid tool search response');
		}
		availability.value = result.total_tools > 0 ? 'available' : 'empty';
	} catch (error) {
		console.error('Error checking tool availability:', error);
		availability.value = 'error';
	}
}

onMounted(checkAvailability);

function handleSubmit() {
	const query = searchValue.value.trim();
	if (availability.value === 'available' && query) {
		void router.push({
			path: '/tool/search',
			query: { q: query },
		});
	}
}
</script>

<style lang="scss" scoped>
.landing-searcher {
	background-color: #0b579f;
	padding: 30px 0;
}

.search-input {
	width: 100%;
}

.search-status {
	margin-top: 0.5rem;
	color: white;
	font-size: 0.875rem;
}

.search-status button {
	margin-left: 0.5rem;
	color: inherit;
	text-decoration: underline;
}

@layer bootstrap {
	.search-input :deep(input[data-slot='base']) {
		padding-inline-start: 3.5rem !important;
	}
}
</style>
