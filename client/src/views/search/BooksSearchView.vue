<template>
	<page-component :model="model">
		<template v-slot:prepend>
			<v-chip
				size="small"
				color="primary"
				class="ml-2"
				variant="flat"
			>
				{{ model.getTotalBooks() }}
			</v-chip>
		</template>

		<template v-slot:append>
			<v-tooltip :text="t(AppLabels.GROUP_BY_CATEGORY)" location="bottom">
				<template v-slot:activator="{ props }">
					<v-btn
						v-bind="props"
						icon
						variant="text"
						density="compact"
						class="mr-2"
						:color="model.getGroupByCategory() ? 'primary' : undefined"
						@click="model.setGroupByCategory(!model.getGroupByCategory())"
					>
						<v-icon size="20">mdi-shape-outline</v-icon>
					</v-btn>
				</template>
			</v-tooltip>

			<v-select
				:model-value="model.getSort()"
				:items="sortOptions"
				item-title="title"
				item-value="value"
				:label="t(AppLabels.SORT_BY)"
				density="compact"
				variant="outlined"
				hide-details
				class="search-toolbar-sort mr-3"
				@update:model-value="model.setSort($event)"
			/>

			<v-btn
				v-if="canEditCatalog"
				color="primary"
				variant="tonal"
				class="text-none mr-2"
				small
				prepend-icon="mdi-file-import-outline"
				@click="importDialog = true"
			>
				{{t(AppLabels.IMPORT)}}
			</v-btn>

			<v-menu v-if="canEditCatalog">
				<template v-slot:activator="{ props }">
					<v-btn
						color="primary"
						variant="elevated"
						class="text-none pr-1"
						small
						@click.stop.prevent="createBookIsbnDialog = true"
					>
						{{t(AppLabels.ADD_BOOK)}}

						<v-divider vertical class="ml-2"/>

						<v-btn
							v-bind="props"
							icon
							variant="text"
							density="compact"
						>
							<v-icon>mdi-chevron-down</v-icon>
						</v-btn>
					</v-btn>
				</template>

				<v-list density="compact">
					<v-list-item @click="createBookManuallyDialog = true">
						<v-list-item-title>{{t(AppLabels.ADD_BOOK_MANUALLY)}}</v-list-item-title>
					</v-list-item>
				</v-list>
			</v-menu>

			<create-book-isbn-dialog
				v-if="createBookIsbnDialog"
				v-model="createBookIsbnDialog"
			/>

			<create-book-manually-dialog
				v-if="createBookManuallyDialog"
				v-model="createBookManuallyDialog"
			/>

			<import-dialog
				v-if="importDialog"
				v-model="importDialog"
				@imported="model.fetchBooks(true)"
			/>

		</template>

		<template v-slot:default>
			<search-filters :model="model"/>

			<empty-state
				v-if="model.getBooks().length === 0 && !loadingBooks"
				icon="mdi-book-plus-outline"
				:chip-icons="['mdi-book-outline', 'mdi-bookshelf', 'mdi-book-open-page-variant', 'mdi-book-multiple-outline', 'mdi-book-open-variant', 'mdi-barcode-scan', 'mdi-book-account-outline', 'mdi-notebook-outline']"
				:title="t(AppLabels.EMPTY_LIBRARY_TITLE)"
				:description="t(AppLabels.EMPTY_LIBRARY_DESC)"
			>
				<v-btn
					v-if="canEditCatalog"
					@click="createBookIsbnDialog = true"
					class="text-none"
					color="primary"
					variant="elevated"
					small
				>
					{{t(AppLabels.ADD_BOOK)}}
				</v-btn>
			</empty-state>

			<template v-else-if="model.getGroupByCategory()">
				<div v-for="group in groupedBooks" :key="group.categoryId ?? 'uncategorized'" class="book-group">
					<div class="book-group-header">
						{{ group.categoryName }}
						<v-chip size="x-small" variant="flat" class="ml-2">{{ group.books.length }}</v-chip>
					</div>
					<div class="book-grid">
						<book-item
							v-for="book in group.books"
							:key="book.getId()"
							:book="book"
						/>
					</div>
				</div>

				<template v-if="loadingBooks">
					<div class="book-grid">
						<book-item-skeleton
							v-for="item in model.getLimit()"
							:key="item"
						/>
					</div>
				</template>

				<!-- Infinite scroll trigger -->
				<div ref="infiniteScrollTrigger" class="infinite-scroll-trigger"></div>
			</template>

			<template v-else>
				<div class="book-grid">
					<book-item
						v-for="book in model.getBooks()"
						:key="book.getId()"
						:book="book"
					/>

					<template v-if="loadingBooks">
						<book-item-skeleton
							v-for="item in model.getLimit()"
							:key="item"
						/>
					</template>
				</div>

				<!-- Infinite scroll trigger -->
				<div ref="infiniteScrollTrigger" class="infinite-scroll-trigger"></div>
			</template>
		</template>
	</page-component>
</template>

<script setup lang="ts">
/**
 * Book search/library view: a card-grid of search results (infinite-scroll,
 * via a scroll-position check against `#scroller`), filters, and the two
 * "add book" entry points (ISBN or manual). Re-runs the search whenever the
 * route's query string changes.
 */
import {Ref, ref, computed, onMounted, onUnmounted, watch, nextTick} from "vue";
import PageComponent from "@/views/PageComponent.vue";
import SearchController, {activeSearchController} from "@/controller/search/SearchController";
import {SortType} from "@vaultisse/types/search/SortType";
import BookItem from "@/views/search/components/BookItem.vue";
import BookItemSkeleton from "@/views/search/components/BookItemSkeleton.vue";
import CreateBookIsbnDialog from "@/views/search/components/CreateBookIsbnDialog.vue";
import router from "@/router/Router";
import CreateBookManuallyDialog from "@/views/search/components/CreateBookManuallyDialog.vue";
import ImportDialog from "@/views/search/components/ImportDialog.vue";
import {useI18n} from "vue-i18n";
import {AppLabels} from "@/plugins/i18n/AppLabels";
import SearchFilters from "@/views/search/components/SearchFilters.vue";
import EmptyState from "@/components/emptyState/EmptyState.vue";
import {applicationService} from "@/service/ApplicationService";
import BookItemModel from "@/model/book/BookItem";

/** Hides catalog-editing actions for roles that can't edit the catalog (readonly, borrower). */
const canEditCatalog = applicationService.canEditCatalog();

/**
 * Page controller: holds the search/filter/sort state, the loaded pages of books and the paging
 * cursor, and talks to the books API.
 */
const model = new SearchController();

/** Translation function for UI labels. */
const {t} = useI18n();

/**
 * `model.getBooks()`, split into one section per category (present in the
 * loaded results) plus a trailing "Uncategorized" section for books with no
 * category - only computed while `model.getGroupByCategory()` is on. Sections
 * are sorted by category name; a section only appears once at least one
 * loaded book belongs to it.
 */
const groupedBooks = computed(() => {
	const groups = new Map<number | null, BookItemModel[]>();
	for (const book of model.getBooks()) {
		const categoryId = book.getCategoryId();
		const bucket = groups.get(categoryId);
		if (bucket) {
			bucket.push(book);
		} else {
			groups.set(categoryId, [book]);
		}
	}

	const named = [...groups.entries()]
		.filter(([categoryId]) => categoryId !== null)
		.map(([categoryId, books]) => ({
			categoryId,
			categoryName: applicationService.getCategory(categoryId)?.getCategoryName() ?? "",
			books
		}))
		.sort((a, b) => a.categoryName.localeCompare(b.categoryName));

	const uncategorized = groups.get(null);
	if (uncategorized) {
		named.push({categoryId: null, categoryName: t(AppLabels.UNCATEGORIZED), books: uncategorized});
	}

	return named;
});

/** Whether the "add book by ISBN" dialog is open. */
const createBookIsbnDialog: Ref<boolean> = ref(false);
/** Whether the "add book manually" dialog is open. */
const createBookManuallyDialog: Ref<boolean> = ref(false);
/** Whether the "import books" dialog is open. */
const importDialog: Ref<boolean> = ref(false);

/**
 * True while the next page of books is being fetched; stops the scroll handler from requesting the
 * same page twice.
 */
const loadingBooks: Ref<boolean> = ref(false);

/**
 * The sentinel element rendered after the last book card. Once it scrolls near the viewport, the
 * next page is loaded.
 */
const infiniteScrollTrigger: Ref<HTMLElement | null> = ref(null);

/** Entries of the sort dropdown: translated title paired with the `SortType` sent to the server. */
const sortOptions = computed(() => [
	{title: t(AppLabels.SORT_NAME_ASC), value: SortType.NAME_ASC},
	{title: t(AppLabels.SORT_NAME_DESC), value: SortType.NAME_DESC},
	{title: t(AppLabels.SORT_DATE_NEWEST), value: SortType.DATE_NEWEST},
	{title: t(AppLabels.SORT_DATE_OLDEST), value: SortType.DATE_OLDEST},
	{title: t(AppLabels.SORT_AUTHOR_LAST_NAME_ASC), value: SortType.AUTHOR_LAST_NAME_ASC},
	{title: t(AppLabels.SORT_AUTHOR_LAST_NAME_DESC), value: SortType.AUTHOR_LAST_NAME_DESC},
	{title: t(AppLabels.SORT_PUBLISHED_NEWEST), value: SortType.PUBLISHED_NEWEST},
	{title: t(AppLabels.SORT_PUBLISHED_OLDEST), value: SortType.PUBLISHED_OLDEST},
	{title: t(AppLabels.SORT_PUBLISHER_ASC), value: SortType.PUBLISHER_ASC},
	{title: t(AppLabels.SORT_PUBLISHER_DESC), value: SortType.PUBLISHER_DESC},
	{title: t(AppLabels.SORT_PAGES_ASC), value: SortType.PAGES_ASC},
	{title: t(AppLabels.SORT_PAGES_DESC), value: SortType.PAGES_DESC},
	{title: t(AppLabels.SORT_CATEGORY_ASC), value: SortType.CATEGORY_ASC},
	{title: t(AppLabels.SORT_CATEGORY_DESC), value: SortType.CATEGORY_DESC}
])

/**
 * Fetches the next page of results when there is one and no request is already running; the loading
 * flag is cleared even if the request fails.
 */
async function loadMoreBooks() {
	if (model.hasNextPage() && !loadingBooks.value) {
		try {
			loadingBooks.value = true;
			model.nextPage();
			await model.fetchBooks();
		} finally {
			loadingBooks.value = false;
		}
	}
}

/**
 * Distance (px) below the viewport at which the trigger still counts as
 * "reached". Without this buffer, the trigger (zero-height, the very last
 * element) sits exactly flush with the viewport bottom at max scroll, so
 * `rect.top < window.innerHeight` is never true there - the last page is
 * unreachable by scrolling.
 */
const SCROLL_TRIGGER_MARGIN = 300;

/**
 * Scroll listener of the scroll container: when the sentinel is within `SCROLL_TRIGGER_MARGIN`
 * pixels of the viewport bottom, loads more books.
 */
function handleScroll() {
	const trigger = infiniteScrollTrigger.value;
	if (trigger) {
		const rect = trigger.getBoundingClientRect();
		if (rect.top < window.innerHeight + SCROLL_TRIGGER_MARGIN) {
			loadMoreBooks();
		}
	}
}

/** Registers the scroll listener and exposes this view's controller to the app bar's filter button. */
onMounted(async () => {
	// Attach scroll listener
	document.getElementById("scroller")!.addEventListener("scroll", handleScroll);

	// Let the global app bar's filter icon (see AppBar.vue) find and drive
	// this view's controller while it's on screen.
	activeSearchController.value = model;
});

/** Removes the scroll listener and releases the shared controller reference when leaving the view. */
onUnmounted(() => {
	document.getElementById("scroller")!.removeEventListener("scroll", handleScroll);

	if (activeSearchController.value === model) {
		activeSearchController.value = null;
	}
});

/** Reloads the first page from scratch whenever the URL query (search text, filters) changes, including on first render. */
watch(() => router.currentRoute.value.query, () => {
	model.fetchBooks(true);
}, {immediate: true})

// If a loaded page doesn't fill/overflow the scroller, no 'scroll' event
// will ever fire to pull in the next page - check after every load instead.
watch(() => model.getBooks(), () => {
	nextTick(handleScroll);
})
</script>

<style scoped>
.search-toolbar-sort {
	max-width: 150px;
	flex: 0 0 auto;
}

.search-toolbar-sort :deep(.v-field) {
	height: 32px;
	min-height: 32px;
	font-size: 13px;
	border-radius: 8px;
}

.search-toolbar-sort :deep(.v-field__input) {
	min-height: 32px;
	padding-top: 0;
	padding-bottom: 0;
}

.search-toolbar-sort :deep(.v-field__append-inner) {
	padding-top: 0;
	align-items: center;
}

.search-toolbar-sort :deep(.v-label) {
	font-size: 12px;
	top: 8px;
}

.book-grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(108px, 1fr));
	gap: 16px 12px;
	padding: 4px;
}

.book-group {
	margin-bottom: 24px;
}

.book-group-header {
	display: flex;
	align-items: center;
	font-size: 15px;
	font-weight: 600;
	padding: 4px 4px 12px;
}
</style>