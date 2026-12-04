<template>
	<div v-if="visible" class="cookie-notice" role="region" aria-label="Cookie notice">
		<p>
			OpenEBench uses 🍪 to ensure you get the best experience on our website.
			<NuxtLink to="/cookies-policy">Cookies policy</NuxtLink>
		</p>
		<button type="button" @click="dismiss">Got it!</button>
	</div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';

const visible = ref(false);
const storageKey = 'cookie:accepted';

onMounted(() => {
	try {
		visible.value = !localStorage.getItem(storageKey);
	} catch (error) {
		console.error('Unable to read cookie notice preference:', error);
		visible.value = true;
	}
});

function dismiss() {
	try {
		localStorage.setItem(storageKey, 'true');
	} catch (error) {
		console.error('Unable to save cookie notice preference:', error);
	}
	visible.value = false;
}
</script>

<style scoped>
.cookie-notice {
	position: fixed;
	z-index: 10000;
	bottom: var(--footer-banner-height, 0px);
	left: 0;
	right: 0;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 1.25rem;
	background: #424851;
	color: white;
}
.cookie-notice p {
	margin: 0;
}
.cookie-notice a {
	color: white;
	text-decoration: underline;
}
.cookie-notice button {
	flex-shrink: 0;
	padding: 0.625rem 2rem;
	border: 0;
	background: #97d058;
	color: white;
	cursor: pointer;
}
@media (max-width: 640px) {
	.cookie-notice {
		flex-direction: column;
		align-items: flex-start;
	}
}
</style>
