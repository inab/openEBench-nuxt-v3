<template>
	<div class="support-context">
		<p class="support-context__help">* Required fields</p>
		<label :for="`${formId}-name`" class="form-label">Your name *</label>
		<input
			:id="`${formId}-name`"
			v-model="name"
			class="form-control mb-3"
			type="text"
			autocomplete="name"
			required
		/>
		<label :for="`${formId}-affiliation`" class="form-label">Affiliation *</label>
		<input
			:id="`${formId}-affiliation`"
			v-model="affiliation"
			class="form-control mb-3"
			type="text"
			autocomplete="organization"
			placeholder="Institution, organization, or independent"
			required
		/>
		<div class="support-context__honeypot" aria-hidden="true">
			<label :for="`${formId}-website`">Website</label>
			<input
				:id="`${formId}-website`"
				v-model="website"
				type="text"
				name="website"
				tabindex="-1"
				autocomplete="off"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
defineProps<{ formId: string }>();
const name = defineModel<string>('name', { required: true });
const affiliation = defineModel<string>('affiliation', { required: true });
const website = defineModel<string>('website', { required: true });
</script>

<style scoped>
.support-context__help {
	color: #5a6875;
	font-size: 0.875rem;
}

.support-context__honeypot {
	position: absolute;
	left: -10000px;
	width: 1px;
	height: 1px;
	overflow: hidden;
}
</style>
