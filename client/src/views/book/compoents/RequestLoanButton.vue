<template>
	<v-chip v-if="pendingRequests > 0" class="mr-2" color="warning" variant="tonal" prepend-icon="mdi-clock-outline">
		{{ t(AppLabels.LOAN_REQUESTED) }}
	</v-chip>

	<v-btn
		v-if="myRequestId !== null"
		variant="outlined"
		density="comfortable"
		class="text-none mr-2"
		:loading="loading"
		:disabled="loading"
		@click="cancelRequest"
	>
		{{ t(AppLabels.CANCEL_REQUEST) }}
	</v-btn>

	<v-btn
		v-else-if="canRequest"
		variant="tonal"
		color="primary"
		density="comfortable"
		class="text-none mr-2"
		prepend-icon="mdi-hand-extended-outline"
		@click="openDialog"
	>
		{{ t(AppLabels.REQUEST_TO_BORROW) }}
	</v-btn>

	<v-dialog v-model="dialog" max-width="480">
		<v-card :title="t(AppLabels.REQUEST_TO_BORROW)" :subtitle="book.getName()">
			<v-card-text>
				<v-textarea
					v-model="note"
					:label="t(AppLabels.LOAN_REQUEST_NOTE)"
					:counter="500"
					maxlength="500"
					rows="3"
					variant="outlined"
					density="compact"
					autofocus
				/>
			</v-card-text>
			<v-card-actions>
				<v-spacer/>
				<v-btn class="text-none" variant="text" :disabled="loading" @click="dialog = false">{{ t(AppLabels.CANCEL) }}</v-btn>
				<v-btn class="text-none" color="primary" variant="elevated" :loading="loading" :disabled="loading" @click="sendRequest">
					{{ t(AppLabels.SEND_REQUEST) }}
				</v-btn>
			</v-card-actions>
		</v-card>
	</v-dialog>
</template>

<script setup lang="ts">
/**
 * Toolbar part of the book view for borrowing: the "Requested" mark when
 * someone is waiting for the book, and the caller's own "Request to borrow"
 * (with an optional note) or "Cancel request" action.
 */
import {computed, ref} from "vue";
import {useI18n} from "vue-i18n";
import Book from "@/model/book/Book";
import {BookStockStatusEnum} from "@vaultisse/types/book/IBookStock";
import {AppLabels} from "@/plugins/i18n/AppLabels";
import {applicationService} from "@/service/ApplicationService";

const props = defineProps<{book: Book}>();
const {t} = useI18n();

const dialog = ref(false);
const note = ref("");
const loading = ref(false);

/** Requests are offered to the same members who get the "My loans" page. */
const enabled = applicationService.hasMyLoans();

const pendingRequests = computed(() => applicationService.isLoansEnabled() ? props.book.getPendingRequests() : 0);

const myRequestId = computed(() => enabled ? props.book.getMyRequestId() : null);

/** Someone else must be able to approve, a copy must be free beyond those asked for, and the caller must not hold one. */
const canRequest = computed(() => {
	const userId = applicationService.getUser().getId();
	const stocks = props.book.getStocks();
	const available = stocks.filter((stock) => stock.getStatus() === BookStockStatusEnum.AVAILABLE).length;

	return enabled && props.book.hasOtherLender() && available > props.book.getPendingRequests() && !stocks.some((stock) => stock.getMemberUserId() === userId);
});

/** Opens the dialog with an empty note. */
function openDialog() {
	note.value = "";
	dialog.value = true;
}

/** Sends the request and closes the dialog. */
async function sendRequest() {
	loading.value = true;
	try {
		await props.book.requestLoan(note.value.trim() || null);
		dialog.value = false;
	} finally {
		loading.value = false;
	}
}

/** Withdraws the caller's request. */
async function cancelRequest() {
	loading.value = true;
	try {
		await props.book.cancelLoanRequest();
	} finally {
		loading.value = false;
	}
}
</script>
