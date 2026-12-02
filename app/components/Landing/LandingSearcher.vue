<template>
	<div class="landing-searcher">
		<form class="container" role="search" @submit.prevent="handleSubmit">
			<UInput
				v-model="searchValue"
				name="searchValue"
				placeholder="Search for individual tools"
				autocomplete="off"
				size="xl"
				aria-label="Search for individual tools"
				class="search-input"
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
						@click="searchValue = ''"
					/>
				</template>
			</UInput>
		</form>
	</div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const searchValue = ref('');
const router = useRouter();

function handleSubmit() {
	const query = searchValue.value.trim();
	if (query) {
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

@layer bootstrap {
	.search-input :deep(input[data-slot='base']) {
		padding-inline-start: 3.5rem !important;
	}
}
</style>
