<template>
	<div class="container d-flex justify-content-center align-items-center">
		<div class="row col-12 col-md-8 shadow p-3 my-5 mx-0 bg-white rounded">
			<div class="col-12 col-sm-12 col-md-6 py-5">
				<h2>Whoops!</h2>
				<p class="mt-3" :role="contactSupport ? 'alert' : undefined">
					{{ description }} <i>{{ id }}</i>
				</p>
				<div v-if="btnPath != null" class="mt-4">
					<UButton @click="handleError">{{ btnText }}</UButton>
				</div>
				<slot name="actions" />
				<SupportContact v-if="contactSupport" :area="supportArea" class="mt-4" />
			</div>
			<div class="col-12 col-sm-12 col-md-6 d-flex align-items-center">
				<emptyImg class="img" />
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import emptyImg from '~/assets/images/illustrations/empty-state.svg?component';
import SupportContact from '~/components/Common/SupportContact.vue';
const props = withDefaults(
	defineProps<{
		description: string;
		id?: string | number | null;
		btnPath?: string | null;
		btnText?: string | null;
		contactSupport?: boolean;
		supportArea?: 'Tools' | 'Observatory' | 'Communities' | 'Projects';
	}>(),
	{
		btnPath: null,
		id: null,
		btnText: null,
		contactSupport: false,
		supportArea: undefined,
	}
);

const router = useRouter();

const handleError = () => {
	if (props.btnPath) {
		router.push(props.btnPath);
	}
};
</script>
<style scoped>
.min-vh-80 {
	min-height: 80vh;
}

.img {
	display: block;
	width: 100%;
	height: auto;
}
</style>
