<template>
	<card-component
		:title="t(AppLabels.EBOOK_FILE)"
		icon="mdi-file-download-outline"
		:counter="files.length"
	>
		<template v-slot:actions>
			<v-btn
				v-if="canEditCatalog"
				@click="triggerFileSelect"
				density="comfortable"
				color="primary"
				class="text-none"
				:loading="loading"
				:disabled="loading"
			>
				{{ t(AppLabels.ADD) }}
			</v-btn>
		</template>

		<template v-slot:default>
			<div v-if="files.length > 0">
				<div
					v-for="file in files"
					:key="file.id"
					class="d-flex align-center my-3"
				>
					<v-icon size="28" class="mr-3" color="primary">{{ fileIcon(file) }}</v-icon>
					<div class="flex-grow-1" style="min-width: 0">
						<div class="text-truncate">{{ file.file_name }}</div>
						<div class="text-body-small" style="color: var(--pb-text-muted)">
							{{ formattedSize(file) }} &middot; {{ formattedDate(file) }}
						</div>
					</div>
					<v-btn
						icon
						variant="text"
						density="compact"
						@click="previewFile = file"
					>
						<v-icon size="21">mdi-eye-outline</v-icon>
					</v-btn>
					<v-btn
						icon
						variant="text"
						density="compact"
						class="mx-1"
						:href="downloadUrl(file)"
					>
						<v-icon size="21">mdi-download</v-icon>
					</v-btn>
					<v-btn
						v-if="canEditCatalog"
						icon
						variant="text"
						density="compact"
						class="mr-4"
						:loading="deleteLoadingId === file.id"
						:disabled="deleteLoadingId !== null"
						@click="removeFile(file)"
					>
						<v-icon size="21" color="error">mdi-delete</v-icon>
					</v-btn>
				</div>
			</div>

			<template v-else>
				<v-hover v-slot="{ isHovering, props: hoverProps }">
					<div
						v-bind="hoverProps"
						class="pb-file-dropzone"
						:class="{'pb-file-dropzone-hover': isHovering}"
						@click="triggerFileSelect"
						@drop.prevent="handleDrop"
						@dragover.prevent
					>
						<v-progress-circular v-if="loading" indeterminate color="primary" size="28"/>
						<template v-else>
							<v-icon size="28" color="primary">mdi-tray-arrow-up</v-icon>
							<span class="text-body-small text-center mt-1">{{ t(AppLabels.EBOOK_FILE_DRAG_AND_DROP) }}</span>
						</template>
					</div>
				</v-hover>
				<div class="text-body-small mt-1" style="text-align: center; width: 100%; color: var(--pb-text-muted)">
					{{ t(AppLabels.EBOOK_FILE_HOVER_INFO) }}
				</div>
			</template>

			<input
				ref="fileInput"
				type="file"
				accept=".epub,.pdf,.mobi,.azw3"
				style="display: none"
				@change="handleFileSelect"
			/>

			<book-file-preview-dialog
				v-if="previewFile"
				:model-value="true"
				@update:model-value="(value) => { if (!value) previewFile = null }"
				:book="book"
				:file="previewFile"
			/>
		</template>
	</card-component>
</template>

<script setup lang="ts">
/**
 * Backed-up ebook files for a book, shown on the book detail view: a list
 * with one row per uploaded file (up to one per type - epub/pdf/mobi),
 * each with a preview (opens `BookFilePreviewDialog`), download and delete
 * action, plus an "add file" action - or, when empty, a click/drag-and-drop
 * dropzone. The uploaded file's type is inferred server-side, so "add file"
 * always just uploads: it replaces any existing file of the same type.
 */
import {applicationService} from "@/service/ApplicationService";
import Book from "@/model/book/Book";
import CardComponent from "@/components/card/CardComponent.vue";
import BookFilePreviewDialog from "@/views/book/compoents/BookFilePreviewDialog.vue";
import {computed, ref, Ref} from "vue";
import {useI18n} from "vue-i18n";
import {AppLabels} from "@/plugins/i18n/AppLabels";
import {PATH_PREFIX} from "@/Constants";
import {IBookFile} from "@vaultisse/types/book/IBookFile";
import {confirmationDialogController} from "@/components/confirmationDialog/ConfirmationDialogController";
import {appSnackbarController, SnackbarType} from "@/components/appSnackbar/AppSnackbarController";

/** Hides catalog-editing actions for roles that can't edit the catalog (readonly, borrower). */
const canEditCatalog = applicationService.canEditCatalog();

/** Translation function for UI labels. */
const {t} = useI18n();

/**
 * Props of the component.
 */
interface Props {
	/** The book whose e-book files are listed. */
	book: Book;
}

/**
 * The component's props.
 */
const props = defineProps<Props>();

/** True while a file is being uploaded. */
const loading: Ref<boolean> = ref(false);
/** Id of the file being deleted (spinner), or null. */
const deleteLoadingId: Ref<number | null> = ref(null);
/** The hidden file input, clicked programmatically by the upload button. */
const fileInput = ref<HTMLInputElement | null>(null);
/** The file opened in the preview, or null. */
const previewFile: Ref<IBookFile | null> = ref(null);

/**
 * Largest accepted upload size in bytes.
 */
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB, matches the server-side limit

/** The book's files. */
const files = computed(() => props.book.getFiles());

/**
 * Icon for a file by its type (epub, pdf, other).
 * @param file The file.
 * @returns A Material Design icon name.
 */
function fileIcon(file: IBookFile): string {
	if (file.file_type === "epub") return "mdi-book-open-page-variant-outline";
	if (file.file_type === "pdf") return "mdi-file-pdf-box";
	return "mdi-tablet";
}

/**
 * URL the file is downloaded from.
 * @param file The file.
 * @returns The download URL.
 */
function downloadUrl(file: IBookFile): string {
	return `${PATH_PREFIX}/book/${props.book.getId()}/file/${file.id}/download`;
}

/**
 * Human-readable file size.
 * @param file The file.
 * @returns The size in KB or MB.
 */
function formattedSize(file: IBookFile): string {
	const kb = file.file_size / 1024;
	return kb < 1024 ? `${kb.toFixed(0)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

/**
 * Upload date in the user's locale.
 * @param file The file.
 * @returns The formatted date.
 */
function formattedDate(file: IBookFile): string {
	return new Date(file.date_created).toLocaleDateString();
}

/**
 * Opens the browser's file picker.
 */
const triggerFileSelect = () => {
	fileInput.value?.click();
};

/**
 * Handles a file chosen in the picker and uploads it.
 * @param event The change event of the file input.
 */
const handleFileSelect = (event: Event) => {
	const target = event.target as HTMLInputElement;
	if (target.files && target.files[0]) {
		loadFile(target.files[0]);
	}
	target.value = "";
};

/**
 * Handles a file dropped on the drop zone and uploads it.
 * @param event The drop event.
 */
const handleDrop = (event: DragEvent) => {
	const files = event.dataTransfer?.files;
	if (files && files[0]) {
		loadFile(files[0]);
	}
};

/**
 * Validates the type (epub, pdf, mobi, azw3) and size, then uploads the file to the book.
 * @param selectedFile The file to upload.
 */
async function loadFile(selectedFile: File) {
	const name = selectedFile.name.toLowerCase();
	if (!name.endsWith(".epub") && !name.endsWith(".pdf") && !name.endsWith(".mobi") && !name.endsWith(".azw3")) {
		appSnackbarController.show({message: t(AppLabels.ONLY_EBOOK_FILES_ALLOWED), type: SnackbarType.ERROR});
		return;
	}

	if (selectedFile.size > MAX_FILE_SIZE) {
		appSnackbarController.show({message: t(AppLabels.FILE_TOO_LARGE), type: SnackbarType.ERROR});
		return;
	}

	try {
		loading.value = true;
		await props.book.uploadFile(selectedFile);
	} finally {
		loading.value = false;
	}
}

/**
 * Asks for confirmation, then deletes a file of the book.
 * @param file The file to delete.
 */
async function removeFile(file: IBookFile) {
	confirmationDialogController.showDialog(
		t(AppLabels.DELETE_FILE),
		t(AppLabels.DELETE_FILE_DESC),
		t(AppLabels.DELETE)
	).then(async () => {
		try {
			deleteLoadingId.value = file.id;
			await props.book.removeFile(file.id);
		} finally {
			deleteLoadingId.value = null;
		}
	})
}
</script>

<style scoped lang="scss">
.pb-file-dropzone {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 16px;
	border: 1px dashed var(--pb-border);
	border-radius: var(--pb-radius);
	cursor: pointer;
}

.pb-file-dropzone-hover {
	background-color: rgba(var(--v-theme-primary), 0.08);
}
</style>
