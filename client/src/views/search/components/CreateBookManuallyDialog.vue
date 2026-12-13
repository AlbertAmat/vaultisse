<template>
	<v-dialog
		v-model="dialog"
		width="700"
		scrollable
		persistent
	>
		<v-card>
			<v-card-title class="d-flex" style="align-items: center">
				{{t(AppLabels.ADD_BOOK)}}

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
				<v-file-upload
					v-model="image"
					density="compact"
					:title="t(AppLabels.DRAG_AND_DROP_BOOK_COVER)"
					clearable
					class="mb-6"
				></v-file-upload>

				<template v-for="(field, index) in fields">
					<v-text-field
						v-if="field.type == FIELD_TYPE.TEXT_FIELD"
						:key="index + '-field'"
						v-model="field.model.value"
						:label="field.label"
						:rules="[field.rules]"
						variant="outlined"
						density="compact"
						:autofocus="index == 0"
					></v-text-field>

					<v-textarea
						v-else-if="field.type == FIELD_TYPE.TEXT_AREA"
						:key="index + '-area'"
						v-model="field.model.value"
						:label="field.label"
						:rules="[field.rules]"
						variant="outlined"
						density="compact"
						:autofocus="index == 0"
					></v-textarea>
				</template>

				<v-select
					v-model="selectedLocation"
					:items="locations"
					:label="t(AppLabels.LOCATIONS)"
					density="compact"
					variant="outlined"
					item-value="value"
					item-title="text"
					clearable
					hide-details
					class="mt-3"
				></v-select>
			</v-card-text>

			<v-divider></v-divider>

			<v-card-actions>
				<v-spacer></v-spacer>
				<v-btn
					variant="text"
					class="text-none"
					@click="dialog = false"
				>
					{{t(AppLabels.CANCEL)}}
				</v-btn>
				<v-btn
					color="primary"
					:loading="loading"
					:disabled="disableButton"
					variant="elevated"
					class="text-none mr-4"
					@click="addBook()"
				>
					{{t(AppLabels.ADD)}}
				</v-btn>
			</v-card-actions>
		</v-card>
	</v-dialog>
</template>

<script setup lang="ts">
/**
 * "Add a book manually" dialog: name/description/ISBN fields plus a cover
 * image drop zone, submitted via `api.books.createBook`. Used as the
 * fallback when a book can't be found by ISBN lookup.
 */
import {computed, ref, Ref, watch} from "vue";
import {validateIsbn10, validateIsbn13} from "@/utils/IsbnVerification";
import { VFileUpload } from 'vuetify/components'
import {api} from "@/plugins/api";
import {bookRoute} from "@/router/routes/BookRoute";
import router from "@/router/Router";
import {appSnackbarController, SnackbarType} from "@/components/appSnackbar/AppSnackbarController";
import {useI18n} from "vue-i18n";
import {AppLabels} from "@/plugins/i18n/AppLabels";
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
 * True while the book is being created.
 */
const loading: Ref<boolean> = ref(false);

/** Title of the new book. */
const name: Ref<string> = ref("");
/** Description of the new book. */
const description: Ref<string> = ref("");
/** ISBN of the new book (optional). */
const isbn: Ref<string> = ref("");
/** Cover image chosen by the user, if any. */
const image: Ref<File | undefined> = ref(undefined);

/**
 * Location to place the book's initial stock in, or null to create the
 * book without one (a stock can still be added later from its page).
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
 * The kind of input a form field is rendered as.
 */
enum FIELD_TYPE {
	/** Single-line text input. */
	TEXT_FIELD,
	/** Multi-line text area. */
	TEXT_AREA,
}

/**
 * The form fields rendered by the dialog: label, bound value, input type and validation rules.
 */
const fields: Array<{ label: string, model: Ref<any>, type: FIELD_TYPE, rules?: any }> = [
	{
		label: t(AppLabels.NAME),
		model: name,
		type: FIELD_TYPE.TEXT_FIELD
	},
	{
		label: t(AppLabels.DESCRIPTION),
		model: description,
		type: FIELD_TYPE.TEXT_AREA
	},
	{
		label: "ISBN",
		model: isbn,
		rules: isbnValidationRule.value,
		type: FIELD_TYPE.TEXT_FIELD
	}
]

/**
 * Disables the add button while saving or when the title is empty.
 */
const disableButton = computed(() => {
	return loading.value || name.value.trim().length === 0;
})

/**
 * Creates the book (with optional cover), adds one available copy at the chosen location, opens the
 * book's page and closes the dialog.
 */
async function addBook() {
	try {
		loading.value = true;
		const id = await api.books.createBook(name.value, description.value, isbn.value, image.value || null);
		if (selectedLocation.value != null) {
			await api.books.addBookStock(id, selectedLocation.value, BookStockStatusEnum.AVAILABLE, {customerId: null, memberUserId: null});
		}
		await router.push(bookRoute.getPath(id));
		appSnackbarController.show({message: t(AppLabels.BOOK_HAS_BEEN_ADDED, {name: name.value}) })
		dialog.value = false;
	} finally {
		loading.value = false;
	}
}

/** Rejects a file that is not an image: shows an error and clears the field. */
watch(() => image.value, (img) => {
	if(img && !img.type.startsWith("image/")) {
		appSnackbarController.show({message: t(AppLabels.ONLY_IMAGES_ALLOWED), type: SnackbarType.ERROR})
		image.value = undefined;
	}
})
</script>