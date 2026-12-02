<template>
	<a :href="href" target="_blank" class="card-link">
		<div class="card main-card">
			<div class="image-container">
				<!-- custom styles for ELIXIR STEERS -->
				<img
					v-if="title === 'ELIXIR STEERS'"
					:src="src"
					class="responsive-img"
					style="max-width: 65%"
				/>
				<img v-else :src="src" class="responsive-img" style="max-width: 80%" />
			</div>
			<hr />
			<h5 class="text-center">{{ title }}</h5>
		</div>
	</a>
</template>

<script setup lang="ts">
defineProps<{
	title: string;
	href: string;
	src: string;
}>();
</script>

<style scoped>
/* Main card styles */
.main-card {
	border: none;
	width: 100%;
	height: 100%;
	min-height: 250px;
	transition:
		transform 0.3s ease-in-out,
		box-shadow 0.3s ease-in-out;
	box-shadow: rgba(0, 0, 0, 0.15) 0px 2px 8px 0px;
}

.main-card:hover {
	transform: scale(1.05);
	box-shadow: rgba(0, 0, 0, 0.15) 0px 5px 15px 0px;
}

.image-container {
	height: 200px;
	display: flex;
	align-items: center;
	justify-content: center;
}

.responsive-img {
	max-height: 100%;
	max-width: 75%;
	object-fit: contain;
}

.card-link {
	display: block;
	width: 100%;
	max-width: 345px;
	height: 100%;
	text-decoration: none;
	color: inherit;
}

h5 {
	padding-bottom: 1rem;
}
</style>
