<template>
	<Transition name="arrow-up">
		<button
			v-if="isVisible"
			class="fixed right-5 flex items-center justify-center w-12 h-12 rounded-full shadow-lg bg-primaryOeb-500 text-white hover:bg-secondaryOeb-500 transition-all"
			:style="{ bottom: `${bottomOffset}px` }"
			aria-label="Scroll to top"
			@click="scrollToTop"
		>
			<UIcon name="i-heroicons-chevron-up-solid" class="text-white text-2xl font-extrabold" />
		</button>
	</Transition>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue';

const isVisible = ref(false);
const bottomOffset = ref(315);

const handleScroll = () => {
	const footerTop =
		document.getElementById('site-footer')?.getBoundingClientRect().top ?? window.innerHeight;
	const maxBottom = Math.max(0, window.innerHeight - 128);
	bottomOffset.value = Math.min(Math.max(315, window.innerHeight - footerTop + 16), maxBottom);
	isVisible.value = window.scrollY > 200;
};

const scrollToTop = () => {
	window.scrollTo({ top: 0, behavior: 'smooth' });
};

onMounted(() => {
	window.addEventListener('scroll', handleScroll);
	window.addEventListener('resize', handleScroll);
	handleScroll();
});

onUnmounted(() => {
	window.removeEventListener('scroll', handleScroll);
	window.removeEventListener('resize', handleScroll);
});
</script>

<style scoped>
button {
	transition:
		opacity 0.2s ease,
		transform 0.3s ease;
	z-index: 2;
}

.arrow-up-enter-from,
.arrow-up-leave-to {
	opacity: 0;
}

.arrow-up-leave-active {
	pointer-events: none;
}

button:hover {
	transform: scale(1.2);
}

@media (prefers-reduced-motion: reduce) {
	button {
		transition: none;
	}
}
</style>
