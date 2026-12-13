<template>
	<v-dialog
		v-model="dialog"
		width="570"
		scrollable
		persistent
		:close-on-content-click="false"
	>
		<v-card>
			<v-card-title class="d-flex" style="align-items: center">
				{{t(AppLabels.ADD_BOOK_ISBN)}}

				<v-spacer></v-spacer>

				<v-btn
					@click="dialog = false"
					variant="text"
					icon
					density="comfortable"
				>
					<v-icon>mdi-close</v-icon>
				</v-btn>
			</v-card-title>
			<v-divider></v-divider>

			<v-card-text>
				<v-card-subtitle class="px-0" style="white-space: normal">
					{{t(AppLabels.ADD_BOOK_ISBN_DESC)}}
				</v-card-subtitle>

				<div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center">
					<v-text-field
						v-model="isbnCode"
						:disabled="loadingIsbnCode.length != 0"
						:rules="[isbnValidationRule]"
						:label="t(AppLabels.ISBN_CODE)"
						variant="outlined"
						hide-details
						density="compact"
						autofocus
						style="flex: 1 1 200px; min-width: 0"
						class="mt-3"
						@keydown.enter="handleEnter()"
					>
						<template v-slot:append-inner>
							<barcode-scanner @value="addBarcodeValue"/>
						</template>
					</v-text-field>

					<v-select
						v-model="selectedLocation"
						:items="locations"
						:label="t(AppLabels.LOCATIONS)"
						density="compact"
						variant="outlined"
						item-value="value"
						item-title="text"
						hide-details
						style="flex: 1 1 200px; min-width: 0"
						class="mt-3"
					></v-select>
				</div>

				<v-list
					density="compact"
					style="max-height: 400px; overflow-y: auto; overflow-x: hidden "
					slim
				>
					<v-list-item
						v-for="(item, index) in isbnCodeList"
						:key="index"
						density="compact"
						class="px-0"
						prepend-icon="mdi-book"
						:title="item"
						slim
					>
						<template v-slot:append>
							<v-progress-circular
								v-if="loadingIsbnCode.includes(item)"
								indeterminate
								size="20"
								color="primary"
							></v-progress-circular>

							<v-tooltip
								v-else-if="notFoundIsbnCode.includes(item)"
								:text="t(AppLabels.ISBN_BOOK_NOT_FOUND)"
								location="top"
							>
								<template v-slot:activator="{ props: tooltipProps }">
									<v-icon
										v-bind="tooltipProps"
										color="warning"
									>
										mdi-book-alert
									</v-icon>
								</template>
							</v-tooltip>

							<v-tooltip
								v-else-if="errorIsbnCode.includes(item)"
								:text="t(AppLabels.ISBN_ADD_ERROR)"
								location="top"
							>
								<template v-slot:activator="{ props: tooltipProps }">
									<v-icon
										v-bind="tooltipProps"
										color="error"
									>
										mdi-alert-circle
									</v-icon>
								</template>
							</v-tooltip>

							<v-icon
								v-else-if="createdBooks.includes(item)"
								color="success"
							>
								mdi-check
							</v-icon>
						</template>
					</v-list-item>
				</v-list>
			</v-card-text>

			<v-divider></v-divider>

			<v-card-actions>
				<v-spacer></v-spacer>
				<v-btn
					text
					class="text-none"
					@click="dialog = false"
				>
					{{t(AppLabels.CANCEL)}}
				</v-btn>
				<v-btn
					v-if="(errorIsbnCode.length != 0 || notFoundIsbnCode.length != 0) && createdBooks.length != 0"
					color="primary"
					variant="elevated"
					class="text-none mr-4"
					@click="dialog = false"
				>
					{{t(AppLabels.CLOSE)}}
				</v-btn>
				<v-btn
					v-else
					color="primary"
					:loading="loadingIsbnCode.length > 0 || loading"
					:disabled="disableButton"
					variant="elevated"
					class="text-none mr-4"
					@click="addBooks()"
				>
					{{t(AppLabels.ADD)}} ({{isbnCodeList.length}})
				</v-btn>
			</v-card-actions>
		</v-card>
	</v-dialog>
</template>

<script setup lang="ts">
/**
 * "Add book(s) by ISBN" dialog: scan/type one or more ISBNs (client-side
 * checksum-validated) into a queue, then create each sequentially via
 * `api.books.createBookFromIsbn` with a 1.5s delay between calls (rate-limit
 * friendly toward the Google Books/Open Library lookups). Each row's icon
 * reflects its outcome: loading, not found, error, or created. Navigates
 * straight to the book detail page when adding exactly one.
 */
import {computed, ref, Ref, watch} from "vue";
import {validateIsbn10, validateIsbn13} from "@/utils/IsbnVerification";
import {api} from "@/plugins/api";
import router from "@/router/Router";
import {AxiosError, AxiosResponse} from "axios";
import {bookRoute} from "@/router/routes/BookRoute";
import Book from "@/model/book/Book";
import BookStock from "@/model/book/BookStock";
import BarcodeScanner from "@/components/barcodeScanner/BarcodeScanner.vue";
import {useI18n} from "vue-i18n";
import {AppLabels} from "@/plugins/i18n/AppLabels";
import {AppError} from "@vaultisse/types/AppError";
import {applicationService} from "@/service/ApplicationService";
import {BookStockStatusEnum} from "@vaultisse/types/book/IBookStock";

/**
 * Props of the dialog.
 */
interface Props {
	/** Whether the dialog is open (`v-model`). */
	modelValue: boolean
}

/**
 * The component's props.
 */
const props = defineProps<Props>();

/** Translation function for UI labels. */
const {t} = useI18n();

/**
 * Events emitted by the dialog.
 */
const emit = defineEmits<{
	(e: 'update:modelValue', value: boolean): void
}>()

/**
 * Two-way binding of the dialog's open state.
 */
const dialog = computed({
	get() {
		return props.modelValue;
	},
	set(value: boolean) {
		emit("update:modelValue", value)
	}
});

/**
 * ISBNs currently being looked up and created.
 */
const loadingIsbnCode: Ref<string[]> = ref([]);

/**
 * ISBNs for which creating the book failed with an error.
 */
const errorIsbnCode: Ref<string[]> = ref([]);

/**
 * ISBNs the book lookup service could not find.
 */
const notFoundIsbnCode: Ref<string[]> = ref([]);

/**
 * True while the queued ISBNs are being processed.
 */
const loading: Ref<boolean> = ref(false);

/** The ISBN typed or scanned in the input field. */
const isbnCode: Ref<string> = ref("");

/**
 * The queue of valid ISBNs waiting to be created.
 */
const isbnCodeList: Ref<string[]> = ref([]);
/** ISBNs whose book was created successfully. */
const createdBooks: Ref<string[]> = ref([]);

/**
 * Disables the add button while a lookup runs or when the queue is empty.
 */
const disableButton = computed(() => {
	return loadingIsbnCode.value.length > 0 || isbnCodeList.value.length == 0
})

/**
 * Location the new books' copies are stored in; defaults to the vault's default location.
 */
const selectedLocation: Ref<number | null> = ref(applicationService.getDefaultLocation()?.getId() ?? null);

/**
 * Items of the location dropdown (`value` = id, `title` = name).
 */
const locations = computed(() => {
	return applicationService.getLocations().map((location) => {
		return {
			value: location.getId(),
			text: location.getName()
		}
	})
})

/**
 * Called when the barcode scanner reads a code: queues it if it is a valid ISBN.
 * @param value The scanned text.
 */
function addBarcodeValue(value: string) {
	if(isValidIsbn(value)) {
		isbnCode.value = value;
		handleEnter()
	}
}

// ISBN validation function
function isValidIsbn(isbn: string): boolean {
	// Remove any non-digit characters (like spaces or dashes)
	isbn = isbn.replace(/[^0-9X]/gi, "");

	// Validate ISBN-13
	if (isbn.length === 13) {
		return validateIsbn13(isbn);
	}

	// Validate ISBN-10
	if (isbn.length === 10) {
		return validateIsbn10(isbn);
	}

	return false;
}

// Computed property for validation rule
const isbnValidationRule = computed(() => {
	return (value: string) => {
		if (isValidIsbn(value)) {
			return true;
		} else {
			return t(AppLabels.INVALID_ISBN_CODE);
		}
	};
});

/**
 * Queues the typed ISBN if valid and clears the input.
 */
function handleEnter() {
	if (isValidIsbn(isbnCode.value)) {
		isbnCodeList.value.push(isbnCode.value);
	}
	isbnCode.value = "";
}

/**
 * Waits for the given time.
 * @param ms Milliseconds to wait.
 * @returns A promise that resolves after the delay.
 */
function delay(ms: number) {
	return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Creates a book for each queued ISBN one by one (1.5 s apart, to be gentle with the lookup
 * service). With a single ISBN the new book's page opens; when all succeed the dialog closes.
 */
async function addBooks() {
	errorIsbnCode.value = [];
	notFoundIsbnCode.value = [];
	loadingIsbnCode.value = [];
	loading.value = true;

	const totalBooks = isbnCodeList.value.length;

	for (const code of isbnCodeList.value) {
		try {
			loadingIsbnCode.value.push(code);

			const id = await api.books.createBookFromIsbn(code, selectedLocation.value);
			createdBooks.value.push(code);

			if (totalBooks === 1) {
				router.push(bookRoute.getPath(id));
			}
		} catch (error:any) {
			console.error("Failed to add book for ISBN", code, error)

			if (error.response?.status === AppError.BOOK_NOT_FOUND) {
				notFoundIsbnCode.value.push(code);
			} else {
				errorIsbnCode.value.push(code);
			}
		} finally {
			const index = loadingIsbnCode.value.indexOf(code);
			loadingIsbnCode.value.splice(index, 1);
		}

		// Wait 1.5 seconds before processing the next ISBN
		await delay(1500);
	}

	loading.value = false;

	if (errorIsbnCode.value.length === 0 && notFoundIsbnCode.value.length === 0 && createdBooks.value.length == totalBooks) {
		dialog.value = false;
	}
}

/** Resets the form when the dialog closes. */
watch(() => dialog.value, () => {
	if (!dialog.value) {
		isbnCode.value = "";
		loading.value = false;
		selectedLocation.value = null;
		isbnCodeList.value = [];
		createdBooks.value = [];
		errorIsbnCode.value = [];
		notFoundIsbnCode.value = [];
		loadingIsbnCode.value = [];
	}
})
</script>