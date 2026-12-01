<template>
	<div ref="stepper" class="stepper row">
		<div
			v-for="(step, index) in stepperStore.steps"
			:key="index"
			class="step flex items-center mb-4 relative"
		>
			<div class="col-12">
				<div
					v-if="index < stepperStore.steps.length - 1"
					class="vertical-line"
					:class="{ short: !step.active }"
				></div>
				<div>
					<p class="flex items-center">
						<span v-if="step.completed" class="step-number mr-3">
							<UIcon name="i-heroicons-check-16-solid" class="text-xl" />
						</span>
						<span v-else class="step-number text-sm mr-3">{{ index + 1 }}</span>

						{{ step.title }}
					</p>
				</div>
				<Transition
					name="step-slide"
					@before-enter="enableStep"
					@before-leave="disableStep"
					@after-enter="stepEntered"
					@after-leave="scrollToEnteredStep"
				>
					<div v-if="step.active" class="step-content">
						<div class="step-content-clip">
							<div class="step-content-inner">
								<!----------------- STEP 1 ------------------->
								<!-------------------------------------------->
								<div v-if="index === 0">
									<div
										class="mx-auto my-4 grid w-full max-w-6xl grid-cols-1 items-stretch justify-items-center gap-5 p-4 sm:grid-cols-3"
									>
										<div class="h-full w-full max-w-80">
											<EvaluationSourceCard
												title="Software Observatory"
												description="Select a software from the Software Observatory's database"
												source="software_observatory"
												icon="mdi-database"
											/>
										</div>
										<div class="h-full w-full max-w-80">
											<EvaluationSourceCard
												title="GitHub repository"
												description="Enter the URL of the software's GitHub repository"
												source="github"
												icon="mdi-github"
											/>
										</div>
										<div class="h-full w-full max-w-80">
											<EvaluationSourceCard
												title="Metadata file"
												description="Provide the URL of a metadata file in Bioschema format"
												source="metadata_file"
												icon="mdi-code-json"
											/>
										</div>
									</div>
								</div>

								<!----------------- STEP 2 ------------------->
								<!-------------------------------------------->
								<div v-if="index === 1" class="my-4 p-4">
									<div v-if="stepperStore.selectedSource === 'github'">
										<GitHubInput />
									</div>
									<div v-else-if="stepperStore.selectedSource === 'software_observatory'">
										<ObservatoryInput />
									</div>
									<div v-else>
										<MetadataFileInput />
									</div>
								</div>

								<!----------------- STEP 3 ------------------->
								<!-------------------------------------------->
								<div v-if="index === 2">
									<MetadataEdit v-if="loadedMetadata" />
									<UAlert
										v-else
										color="error"
										variant="soft"
										description="Metadata has not loaded yet. Go back and complete the previous step before editing it."
									/>
								</div>

								<!----------------- STEP 4 ------------------->
								<!-------------------------------------------->
								<div v-if="index === 3">
									<div>
										<ResultsTabs />
									</div>
									<div class="buttons mt-2 mx-5">
										<UButton
											v-if="index === stepperStore.steps.length - 1"
											variant="ghost"
											color="error"
											@click="stepperStore.cancelSteps"
										>
											Cancel
										</UButton>
										<div class="text-right">
											<UButton
												v-if="index > 0"
												class="mr-2"
												color="neutral"
												variant="ghost"
												size="md"
												@click="stepperStore.goBack(index)"
											>
												Back
											</UButton>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</Transition>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useStepperStore } from '~~/stores/observatory/evaluation/index';
import { useMetadataStore } from '~~/stores/observatory/evaluation/metadata';
import { storeToRefs } from 'pinia';
import EvaluationSourceCard from '@/components/Observatory/evaluation/EvaluationSourceCard.vue';
import GitHubInput from '@/components/Observatory/evaluation/GitHub/GitHubInput.vue';
import ObservatoryInput from '@/components/Observatory/evaluation/Observatory/ObservatoryInput.vue';
import MetadataFileInput from '@/components/Observatory/evaluation/MetadataFile/MetadataFileInput.vue';
import MetadataEdit from '@/components/Observatory/evaluation/Metadata/MetadataEdit.vue';
import ResultsTabs from '@/components/Observatory/evaluation/Results/ResultsTabs.vue';

const stepperStore = useStepperStore();
const metadataStore = useMetadataStore();
const stepper = ref<HTMLElement | null>(null);
let enteredStep: Element | null = null;
// Getters
const loadedMetadata = computed(() => metadataStore.getLoadedMetadata);

storeToRefs(stepperStore);

function enableStep(element: Element) {
	element.removeAttribute('inert');
}

function disableStep(element: Element) {
	element.setAttribute('inert', '');
	if (enteredStep === element) enteredStep = null;
}

function stepEntered(element: Element) {
	enteredStep = element;
	scrollToEnteredStep();
}

function scrollToEnteredStep() {
	if (!enteredStep?.isConnected || enteredStep.hasAttribute('inert')) {
		enteredStep = null;
		return;
	}
	if (stepper.value?.querySelector('.step-slide-leave-active')) return;

	const step = enteredStep.closest<HTMLElement>('.step');
	enteredStep = null;
	step?.scrollIntoView({
		behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
		block: 'start',
	});
}
</script>

<style scoped>
.stepper {
	display: flex;
	flex-direction: column;
}
.step {
	display: flex;
	align-items: center;
	margin-bottom: 1rem;
	margin-top: 1rem;
	position: relative;
	scroll-margin-top: 85px;
}
.content {
	display: flex;
	flex-direction: column;
}
.buttons {
	display: flex;
	justify-content: space-between;
	align-items: center;
}
.step-content {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	grid-template-rows: 1fr;
	margin-left: 2rem;
}
.step-content-clip {
	min-height: 0;
	min-width: 0;
}
.step-content-inner {
	padding-top: 1rem;
}
.step-slide-enter-active,
.step-slide-leave-active {
	transition:
		grid-template-rows 260ms ease,
		opacity 260ms ease;
}
.step-slide-enter-active .step-content-clip,
.step-slide-leave-active .step-content-clip {
	overflow: hidden;
}
.step-slide-leave-active {
	pointer-events: none;
}
.step-slide-enter-from,
.step-slide-leave-to {
	grid-template-rows: 0fr;
	opacity: 0;
}
.step-number {
	color: white;
	height: 25px;
	width: 25px;
	background: #0b579f;
	border-radius: 50px;
	font-weight: bold;
	display: flex;
	justify-content: center;
	align-items: center;
}
.vertical-line {
	position: absolute;
	left: 24px; /* Adjust this value to align with your icons */
	top: 32px; /* Adjust this value to align with your icons */
	width: 1px;
	background-color: #dfe3ea;
	height: 100%; /* Adjust this value to align with your icons */
}
.vertical-line.short {
	height: 2rem; /* Adjust this value as needed */
}
@media (prefers-reduced-motion: reduce) {
	.step-slide-enter-active,
	.step-slide-leave-active {
		transition: none;
	}
}
</style>
