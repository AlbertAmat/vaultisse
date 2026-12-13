<template>
	<div v-if="model.hasActiveFilters()" class="search-filters">
		<v-chip
			v-for="filter in selectedFilters"
			:key="filter.value"
			label
			class="mr-2"
			closable
			color="primary"
			@click:close="model.removeFilter(filter.value)"
		>{{ filter.title }}</v-chip>

		<v-chip
			v-if="model.hasDateRange()"
			label
			closable
			color="primary"
			@click:close="model.clearDateRange()"
		>{{ dateRangeLabel }}</v-chip>

		<v-chip
			v-for="chip in extraChips"
			:key="chip.field"
			label
			class="mr-2"
			closable
			color="primary"
			@click:close="model.setExtraFilters({[chip.field]: null})"
		>{{ chip.label }}</v-chip>

		<v-chip
			v-if="categoryLabel"
			label
			closable
			color="primary"
			@click:close="model.clearCategoryId()"
		>{{ categoryLabel }}</v-chip>
	</div>
</template>

<script setup lang="ts">
/**
 * Search view's active-filter summary: removable chips for the current
 * `SearchFilter`(s) and upload-date range - adding/changing them now happens
 * from the filter menu docked in the global search box (see `AppBar.vue`),
 * which drives the same `SearchController` via `activeSearchController`.
 * Renders nothing when no filter/date range is active, to keep the library
 * view's toolbar area free.
 */
import SearchController from "@/controller/search/SearchController";
import {SearchFilter} from "@vaultisse/types/search/SearchFilter";
import {computed, ref, Ref, watch} from "vue";
import {api} from "@/plugins/api";
import type {SearchExtraFilters} from "@vaultisse/types/search/SearchExtraFilters";
import {useI18n} from "vue-i18n";
import {AppLabels} from "../../../plugins/i18n/AppLabels";
import {applicationService} from "@/service/ApplicationService";

interface Props {
	model: SearchController
}

const props = defineProps<Props>();

const {t} = useI18n();

const filters = computed(() => [
	{
		title: t(AppLabels.NO_STOCK_FILTER),
		value: SearchFilter.NO_STOCK
	},
	{
		title: t(AppLabels.HAS_STOCK_FILTER),
		value: SearchFilter.HAS_STOCK
	},
	...(applicationService.isLoansEnabled() ? [
		{
			title: t(AppLabels.ON_LOAN_FILTER),
			value: SearchFilter.ON_LOAN
		}
	] : []),
	{
		title: t(AppLabels.RECENT_FILTER),
		value: SearchFilter.RECENT
	},
	{
		title: t(AppLabels.WANT_TO_READ),
		value: SearchFilter.WANT_TO_READ
	},
	{
		title: t(AppLabels.CURRENTLY_READING),
		value: SearchFilter.CURRENTLY_READING
	},
	{
		title: t(AppLabels.READ),
		value: SearchFilter.READ
	},
	{
		title: t(AppLabels.HAS_EBOOK_FILTER),
		value: SearchFilter.HAS_EBOOK
	},
	{
		title: t(AppLabels.UNCATEGORIZED),
		value: SearchFilter.NO_CATEGORY
	}
])

/** Name of the filtered author, looked up only when that filter is set. */
const authorName: Ref<string> = ref("");

watch(() => props.model.getExtraFilters().authorId, async (authorId) => {
	authorName.value = "";
	if (authorId) {
		const authors = await api.authors.getAuthors();
		authorName.value = authors.find((author) => author.id === authorId)?.name ?? "";
	}
}, {immediate: true})

const extraChips = computed(() => {
	const extra = props.model.getExtraFilters();
	const labels: Record<keyof SearchExtraFilters, string | undefined> = {
		authorId: authorName.value,
		languageCode: applicationService.getLanguage(extra.languageCode ?? null)?.getLanguageName(),
		formatId: applicationService.getFormat(extra.formatId ?? 0)?.getFormatName(),
		locationId: applicationService.getLocations().find((l) => l.getId() === extra.locationId)?.getName(),
		yearFrom: `${t(AppLabels.YEAR_FROM)} ${extra.yearFrom}`,
		yearTo: `${t(AppLabels.YEAR_TO)} ${extra.yearTo}`
	};

	return (Object.keys(labels) as (keyof SearchExtraFilters)[])
		.filter((field) => extra[field])
		.map((field) => ({field, label: labels[field] || String(extra[field])}));
})

const selectedFilters = computed(() => {
	return props.model.getFilters().map((filterValue) => {
		return filters.value.find((filter) => filter.value == filterValue) as Record<string, any>
	})
})

const dateRangeLabel = computed(() => {
	const from = props.model.getDateFrom();
	const to = props.model.getDateTo();
	if (from && to) return `${from} – ${to}`;
	if (from) return `${t(AppLabels.DATE_FROM)} ${from}`;
	return `${t(AppLabels.DATE_TO)} ${to}`;
})

const categoryLabel = computed(() => {
	const categoryId = props.model.getCategoryId();
	if (categoryId === null) return null;
	return applicationService.getCategory(categoryId)?.getCategoryName() ?? null;
})
</script>

<style scoped>
.search-filters {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
}
</style>
