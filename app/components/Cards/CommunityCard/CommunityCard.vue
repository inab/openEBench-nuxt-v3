<template>
	<div class="h-100 community-card">
		<div class="community-card__item max-w-sm rounded overflow-visible text-zinc-700">
			<div class="community-card__item__image">
				<div
					class="community-card__item__image__box"
					:style="{ backgroundImage: 'url(' + logo + ')' }"
				></div>
			</div>
			<div class="community-card__item__acronym font-bold text-xl">
				{{ acronym }}
			</div>
			<div class="community-card__item__body">
				<div class="w-100 community-card__item__body__header">
					<div class="w-100 community-card__item__body__name" :title="name">
						{{ name }}
					</div>
				</div>
				<div class="community-card__item__body__content__wrapper">
					<div
						v-if="benchmarkingEvents && benchmarkingEvents.length > 0"
						class="community-card__chip community-card__events-chip custom-badget btn-custom-badget rounded-full cursor-pointer"
						title="View events"
					>
						<NuxtLink :to="eventsChipLink">
							<font-awesome-icon :icon="['far', 'calendar-check']" />
							{{ benchmarkingEvents.length }}
							{{ pluralize('Events', benchmarkingEvents.length) }}
						</NuxtLink>
					</div>
					<div
						class="community-card__chip community-card__status-chip inline-block rounded-full custom-badget font-semibold"
						:class="statusClass"
						style="cursor: default"
					>
						<div
							class="text-xs font-normal leading-none max-w-full flex-initial font-semibold"
							:title="`${'Status'} ${status}`"
						>
							{{ status }}
						</div>
					</div>
					<div
						v-if="referenceTools.length > 0"
						class="community-card__chip community-card__tools-chip inline-block rounded-full custom-badget btn-custom-badget font-semibold"
					>
						<font-awesome-icon :icon="['fas', 'gear']" />
						{{ referenceTools.length }}
						{{ pluralize('Tools', referenceTools.length) }}
					</div>
				</div>
				<!-- Keyword display is pending a decision.
				<div v-if="visibleKeywords.length" class="community-card__keywords">
					<div class="community-card__keywords-label">Keywords</div>
					<ul class="community-card__keywords-list" aria-label="Keywords">
						<li v-for="(keyword, index) in visibleKeywords" :key="index">
							{{ keyword }}
						</li>
					</ul>
				</div> -->
				<!-- Current Event -->
				<div class="community-card__item__body__footer">
					<NuxtLink
						:to="to"
						class="text-primaryOeb-500 hover:bg-primaryOeb-50 rounded p-2 cursor-pointer"
					>
						{{ actionLabel }}
					</NuxtLink>

					<!-- Dropdown -->
					<div class="dropdown community-card__item__dropdown">
						<button
							id="dropdownMenuButton"
							class="text-gray-800 rounded-full w-10 h-10 flex items-center justify-center hover:bg-gray-100 text-decoration-none"
							type="button"
							data-bs-toggle="dropdown"
							aria-expanded="false"
						>
							<font-awesome-icon :icon="['fas', 'ellipsis-vertical']" />
						</button>
						<ul class="dropdown-menu" aria-labelledby="dropdownMenuButton">
							<li v-for="item in itemsCommunityLinks" :key="item.label">
								<a :href="item.uri" class="dropdown-item" target="_blank" @click.stop>
									<span>{{ item.label }}</span>
									<UIcon
										name="i-heroicons-arrow-top-right-on-square"
										class="flex-shrink-0 h-4 w-4 text-gray-800 dark:text-gray-500 ms-2"
									/>
								</a>
							</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import pluralize from 'pluralize';
import type { LinkItem } from '~~/types/pages-types';

const props = defineProps<{
	id: string;
	acronym: string;
	name: string;
	logo: string;
	links: LinkItem[] | undefined;
	status: string;
	benchmarkingEvents: Array<unknown>;
	referenceTools: Array<unknown>;
	summary: string;
	keywords?: string[] | null;
	to: string;
	actionLabel?: string;
}>();

const actionLabel = computed(() => props.actionLabel ?? 'Current Event');
// Restore when the keyword display is enabled.
// const visibleKeywords = computed(() =>
// 	(props.keywords ?? []).map((keyword) => keyword.trim()).filter(Boolean)
// );

const itemsCommunityLinks = (props.links ?? []).filter((item) => item.comment !== '@logo');

const statusClass = computed(() => {
	const normalizedStatus = props.status.toLowerCase();
	const supportedStatuses = ['active', 'archived', 'incubating', 'abandoned'];
	return supportedStatuses.includes(normalizedStatus)
		? `status-${normalizedStatus}`
		: 'community-card__status-chip--default';
});

const eventsChipLink = computed(() => {
	if (props.benchmarkingEvents && props.benchmarkingEvents.length === 1) {
		return props.to;
	}
	return `${props.to}/events`;
});
</script>

<style scoped lang="scss">
.community-card__item {
	transition: transform 0.2s;
	display: flex;
	flex-direction: column;
	justify-content: start;
	height: 100%;
	text-decoration: none;
	/* cursor: pointer removed — the whole card is no longer clickable */
	box-shadow: rgba(0, 0, 0, 0.15) 0px 5px 15px 0px;

	&:hover {
		transform: scale(1.05);
	}

	&__image {
		padding: 10px 20px 10px 20px;
		height: 140px;

		a {
			display: block;
			height: 120px;
		}

		&__box {
			height: 120px;
			background-repeat: no-repeat;
			background-size: contain;
			background-position: center;
		}
	}

	&__acronym {
		text-align: center;
		padding: 10px 0;
		background-color: #b0d9ff;
	}

	&__body {
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		flex-grow: 1;
		padding: 10px 15px 15px;
		font-size: 14px;
		font-weight: 400;
		letter-spacing: 0.1px;
		line-height: 22px;

		&__header {
			text-decoration: none;
			border: none;
			line-height: 1.375rem;
			letter-spacing: 0.0071428571em;
			font-weight: 500;
			padding-bottom: 12px;

			div {
				border: none;
			}
		}

		&__name {
			display: -webkit-box;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 3;
			line-clamp: 3;
			overflow: hidden;
			min-height: 4.125rem; /* 3 lines */
		}

		&__content {
			&__wrapper {
				display: flex;
				flex-wrap: wrap;
				align-content: flex-start;
				gap: 10px;
				padding-bottom: 16px;
				/* Same chip row height in every card */
				min-height: 44px;

				a {
					height: 28px;
					text-decoration: none;
					display: flex;
					justify-content: center;
					align-items: center;
					gap: 5px;
					font-size: 12px;
				}

				.custom-badget {
					padding: 0px 15px;
					height: 28px;
					display: flex;
					align-items: center;
					font-size: 12px;
				}
			}
		}

		&__footer {
			display: flex;
			justify-content: space-between;
			align-items: end;
			margin-top: auto;

			a {
				text-decoration: none;
				text-transform: uppercase;
				font-weight: 550;
			}
		}
	}
}

.community-card__chip {
	font-weight: 600;
}

.community-card__events-chip {
	background-color: #fff;
	color: var(--color-gray-400);
	border: 1px solid var(--color-gray-400);
	transition: 0.5s;

	a {
		color: inherit;
	}

	&:hover {
		background-color: var(--color-primary-500);
		color: var(--color-primary-50);

		a {
			color: var(--color-primary-50);
			text-decoration: none;
		}
	}
}

.community-card__status-chip {
	cursor: default;

	&.status-active {
		background-color: var(--color-statusActive-50);
		color: var(--color-statusActive-500);
		border: 1px solid var(--color-statusActive-500);
	}

	&.status-archived {
		background-color: var(--color-statusArchived-50);
		color: var(--color-statusArchived-500);
		border: 1px solid var(--color-statusArchived-500);
	}

	&.status-incubating {
		background-color: var(--color-statusIncubating-50);
		color: var(--color-statusIncubating-500);
		border: 1px solid var(--color-statusIncubating-500);
	}

	&.status-abandoned {
		background-color: var(--color-statusAbandoned-50);
		color: var(--color-statusAbandoned-500);
		border: 1px solid var(--color-statusAbandoned-500);
	}

	&--default {
		background-color: var(--color-gray-200);
		color: var(--color-gray-700);
	}
}

.community-card__tools-chip {
	background-color: var(--color-gray-200);
	color: var(--color-primaryOeb-950);
}

.community-card__keywords {
	padding-bottom: 16px;
}

.community-card__keywords-label {
	margin-bottom: 6px;
	color: #687582;
	font-size: 0.75rem;
	font-weight: 600;
	line-height: 1.25;
}

.community-card__keywords-list {
	display: flex;
	flex-wrap: wrap;
	gap: 5px;
	margin: 0;
	padding: 0;
	list-style: none;

	li {
		max-width: 100%;
		padding: 3px 8px;
		border-radius: 0.375rem;
		background: #f1f5f9;
		color: #34495e;
		font-size: 0.75rem;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
}

.community-card__item__dropdown {
	position: relative;

	.dropdown-menu {
		position: absolute;
		top: 100%;
		left: 0;
		z-index: 1050;
		min-width: 110px;
		margin: 40px !important;
		transform: translateX(-100%) !important;
		pointer-events: auto;
	}

	.dropdown-item {
		text-transform: capitalize;
		display: flex !important;
		align-items: center !important;
		font-size: 12px;
		line-height: 1.25;
		padding: 0.375rem 0.75rem;
	}
}
</style>
