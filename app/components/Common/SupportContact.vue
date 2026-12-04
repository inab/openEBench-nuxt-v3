<template>
	<div>
		<UButton
			variant="outline"
			:aria-expanded="showContactForm"
			:aria-controls="formId"
			@click="showContactForm = !showContactForm"
		>
			{{ showContactForm ? 'Close support form' : 'Contact support' }}
		</UButton>
		<form
			v-if="showContactForm"
			:id="formId"
			class="support-form mt-3"
			@submit.prevent="draftLink?.open()"
		>
			<p class="support-form__help">
				This opens a draft in your email app; it does not send it automatically.
			</p>
			<SupportContextFields
				v-model:name="name"
				v-model:affiliation="affiliation"
				v-model:website="website"
				:form-id="formId"
			/>
			<label :for="`${formId}-subject`" class="form-label">Subject</label>
			<input
				:id="`${formId}-subject`"
				:value="subject"
				class="form-control mb-3"
				type="text"
				disabled
			/>
			<label :for="`${formId}-message`" class="form-label">Message *</label>
			<textarea
				:id="`${formId}-message`"
				v-model="message"
				class="form-control mb-3"
				rows="4"
				placeholder="Please describe what happened."
				required
			/>
			<SupportDraftLink v-if="validForm" ref="draftLink" :href="mailToLink" />
			<p v-else class="support-form__help">Fill in all required fields to open an email draft.</p>
		</form>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { supportContext, supportMailto } from '~~/constants/support';
import SupportContextFields from './SupportContextFields.vue';
import SupportDraftLink from './SupportDraftLink.vue';

const props = defineProps<{
	area?: 'Tools' | 'Observatory' | 'Communities' | 'Projects' | 'Dashboard';
}>();
const showContactForm = ref(false);
const formId = `support-form-${useId()}`;
const name = ref('');
const affiliation = ref('');
const website = ref('');
const subject = computed(
	() => `OpenEBench ${props.area ? `${props.area} ` : ''}data loading issue`
);
const message = ref('');
const draftLink = ref<InstanceType<typeof SupportDraftLink> | null>(null);
const validForm = computed(
	() => name.value.trim() && affiliation.value.trim() && message.value.trim() && !website.value
);
const mailToLink = computed(() =>
	supportMailto(
		subject.value,
		`${supportContext(name.value, affiliation.value)}\n\n${message.value.trim()}`
	)
);
</script>

<style scoped>
.support-form__help {
	color: #6b7280;
	font-size: 0.875rem;
}
</style>
