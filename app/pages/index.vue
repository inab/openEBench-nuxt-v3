<template>
	<div ref="landingPage">
		<WelcomeSection />
		<LandingSearcher />
		<div class="scroll-down-container">
			<a
				href="#key-features"
				class="scroll-down"
				aria-label="Scroll to feature overview"
				@click.prevent="scrollToFeatures"
			/>
		</div>
		<LandingKeyFeatures id="key-features" />
		<LandingFeatureTease />
		<LandingNumbers />
		<LandingLogos />
	</div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import WelcomeSection from '@/components/Landing/LandingHeader.vue';
import LandingSearcher from '@/components/Landing/LandingSearcher.vue';
import LandingKeyFeatures from '@/components/Landing/LandingKeyFeatures.vue';
import LandingFeatureTease from '@/components/Landing/LandingFeatureTease.vue';
import LandingNumbers from '@/components/Landing/LandingNumbers.vue';
import LandingLogos from '@/components/Landing/LandingLogos.vue';

const landingPage = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | undefined;

function scrollToFeatures() {
	document.getElementById('key-features')?.scrollIntoView({
		behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
	});
}

onMounted(() => {
	if (
		!landingPage.value ||
		!('IntersectionObserver' in window) ||
		window.matchMedia('(prefers-reduced-motion: reduce)').matches
	)
		return;
	observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					entry.target.classList.remove('landing-reveal-pending');
					observer?.unobserve(entry.target);
				}
			}
		},
		{ rootMargin: '0px 0px -30px 0px' }
	);
	landingPage.value.querySelectorAll('[data-landing-reveal]').forEach((element) => {
		element.classList.add('landing-reveal-pending');
		observer?.observe(element);
	});
});

onUnmounted(() => observer?.disconnect());
</script>

<style scoped>
.scroll-down-container {
	display: flex;
	justify-content: center;
	padding: 20px 0 10px;
}
.scroll-down {
	position: relative;
	width: 30px;
	height: 50px;
	border: 2px solid #396fba;
	border-radius: 50px;
}
.scroll-down::before,
.scroll-down::after {
	content: '';
	position: absolute;
	top: 20%;
	left: 50%;
	width: 10px;
	height: 10px;
	border: solid #396fba;
	border-width: 0 2px 2px 0;
	transform: translate(-50%, -100%) rotate(45deg);
	animation: scroll-down 1s ease-in-out infinite;
}
.scroll-down::before {
	animation-delay: 0.3s;
}
@keyframes scroll-down {
	0% {
		opacity: 0;
	}
	30%,
	60% {
		opacity: 1;
	}
	100% {
		top: 90%;
		opacity: 0;
	}
}
#key-features {
	scroll-margin-top: 85px;
}
:deep([data-landing-reveal]) {
	transition:
		opacity 650ms ease,
		transform 650ms ease;
}
:deep(.landing-reveal-pending) {
	opacity: 0;
	transform: translateY(24px);
}
@media (prefers-reduced-motion: reduce) {
	.scroll-down::before,
	.scroll-down::after {
		animation: none;
	}
	.scroll-down::after {
		top: 65%;
	}
	:deep([data-landing-reveal]) {
		transition: none;
	}
}
</style>
