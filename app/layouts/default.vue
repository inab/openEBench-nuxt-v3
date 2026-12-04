<template>
	<div class="site-layout">
		<HeaderMenu />
		<div :class="route.meta.compactHeader ? 'compact-header-spacer' : 'py-4 my-3'"></div>
		<ScrollToTop />
		<div class="site-content">
			<NuxtPage />
		</div>
		<TheFooter id="site-footer" />
		<CookieNotice />
		<footer class="footer2 text-center py-1">
			Made with
			<font-awesome-icon :icon="['fas', 'heart']" style="color: #dc2626" />
			in Barcelona.
		</footer>
	</div>
</template>

<script setup lang="ts">
import HeaderMenu from '~/components/Header/HeaderMenu.vue';
import ScrollToTop from '~/components/Common/ArrowUp.vue';
import TheFooter from '~/components/TheFooter.vue';
import CookieNotice from '~/components/Common/CookieNotice.vue';
const route = useRoute();
// useHead({
//   title:
//     "OpenEBench - The ELIXIR gateway to benchmarking communities, software monitoring, and quality metrics",
//   meta: [
//     {
//       name: "OpenEBench",
//       content:
//         "OpenEBench is the ELIXIR gateway to benchmarking communities, software monitoring, and quality metrics for life sciences tools and workflows.",
//     },
//   ],
// });
</script>

<style scoped>
.site-layout {
	--footer-banner-height: 2.5rem;
	display: flex;
	flex-direction: column;
	min-height: 100vh;
	padding-bottom: var(--footer-banner-height);
}
.site-content {
	flex: 1 0 auto;
	min-width: 0;
}
:deep(#site-footer) {
	padding-right: 5rem;
}
.compact-header-spacer {
	height: 65px;
}
.footer2 {
	position: fixed;
	right: 0;
	bottom: 0;
	left: 0;
	z-index: 90;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.25rem;
	height: var(--footer-banner-height);
	background-color: #f5f5f5;
}
</style>
