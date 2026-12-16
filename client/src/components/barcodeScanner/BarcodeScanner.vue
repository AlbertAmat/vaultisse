<template>
	<v-dialog v-model="dialog" width="500">
		<template v-slot:activator="{ props: activatorProps }">
			<v-btn v-bind="activatorProps" variant="text" icon density="compact">
				<v-icon>mdi-barcode-scan</v-icon>
			</v-btn>
		</template>

		<v-card min-height="300px">
			<v-card-title class="d-flex align-center justify-space-between">
				<span>{{t(AppLabels.SCAN_BARCODE)}}</span>
				<v-btn
					v-if="videoDevices.length > 1"
					size="small"
					variant="tonal"
					prepend-icon="mdi-camera-flip"
					@click="cycleCamera"
				>
					{{ currentDeviceIndex + 1 }}/{{ videoDevices.length }}
				</v-btn>
			</v-card-title>
			<v-divider></v-divider>

			<v-card-text>
				<v-alert
					v-if="errorMessage"
					type="error"
					density="compact"
					class="mb-4"
				>
					{{errorMessage}}
				</v-alert>

				<v-select
					v-if="videoDevices.length > 1 && !errorMessage"
					v-model="selectedDeviceId"
					:items="videoDevices"
					item-title="label"
					item-value="deviceId"
					density="compact"
					variant="outlined"
					hide-details
					class="mb-3"
					@update:model-value="restartWithSelectedCamera"
				/>

				<div v-show="!errorMessage" class="video-wrapper" @click="triggerFocus">
					<video ref="videoRef" class="barcode-reader" muted playsinline></video>
				</div>

				<div v-if="zoomRange && !errorMessage" class="d-flex align-center mt-2">
					<v-icon size="small" class="mr-2">mdi-magnify-minus</v-icon>
					<v-slider
						v-model="zoomLevel"
						:min="zoomRange.min"
						:max="Math.min(zoomRange.max, 4)"
						:step="zoomRange.step || 0.1"
						density="compact"
						hide-details
						@update:model-value="applyZoom"
					/>
					<v-icon size="small" class="ml-2">mdi-magnify-plus</v-icon>
				</div>
			</v-card-text>
		</v-card>
	</v-dialog>
</template>

<script setup lang="ts">
/**
 * Small icon button that opens a dialog using the device camera (via
 * @zxing/browser, which is far more reliable at 1D/EAN-13 detection than
 * the unmaintained html5-qrcode this used to rely on) to scan a
 * barcode/QR code. Emits `value` with the decoded text and auto-closes on
 * the first successful scan. Used anywhere a stock code or ISBN can be
 * typed, as a camera-based alternative.
 *
 * Uses a template ref (not `getElementById`) for the video element because
 * several instances of this component can be mounted at once (global app
 * bar + a dialog on the current page) - looking the element up by a shared
 * id would attach the reader to whichever instance's element happens to be
 * first in the DOM instead of the one the user actually opened.
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { BarcodeFormat, ChecksumException, DecodeHintType, FormatException, NotFoundException } from "@zxing/library";
import { useI18n } from "vue-i18n";
import { AppLabels } from "@/plugins/i18n/AppLabels";

const emit = defineEmits<{
	(e: 'value', value: string): void
}>()

const {t} = useI18n();
const STORAGE_KEY = "vaultisse_barcode_camera_id";

const dialog = ref(false);
const videoRef = ref<HTMLVideoElement | null>(null);
const errorMessage = ref<string | null>(null);

const videoDevices = ref<{ deviceId: string; label: string }[]>([]);
const selectedDeviceId = ref<string | undefined>(localStorage.getItem(STORAGE_KEY) || undefined);

const zoomRange = ref<{ min: number; max: number; step: number } | null>(null);
const zoomLevel = ref<number>(1);

const currentDeviceIndex = computed(() =>
	Math.max(0, videoDevices.value.findIndex((d) => d.deviceId === selectedDeviceId.value))
);

const hints = new Map();
// ISBNs are always EAN-13. Keep a couple of related 1D formats plus QR
// (this component doubles as a generic stock-code scanner) rather than
// leaving every format enabled, which slows down and confuses the decoder.
hints.set(DecodeHintType.POSSIBLE_FORMATS, [
	BarcodeFormat.EAN_13,
	BarcodeFormat.EAN_8,
	BarcodeFormat.UPC_A,
	BarcodeFormat.UPC_E,
	BarcodeFormat.CODE_128,
	BarcodeFormat.QR_CODE,
]);
hints.set(DecodeHintType.TRY_HARDER, true);

// The default delayBetweenScanAttempts (500ms, i.e. 2 decode attempts per
// second) is far too slow for a handheld 1D barcode scan: the video preview
// itself still looks sharp at full framerate, but the decoder only gets 2
// still frames a second to work with, and any one of those can land
// mid-motion-blur or slightly misaligned. Match roughly the old
// html5-qrcode config (fps: 10) instead.
const codeReader = new BrowserMultiFormatReader(hints, {delayBetweenScanAttempts: 100});
let controls: { stop: () => void } | null = null;
// Bumped on every stop, so a camera start that is still pending can tell that
// it is no longer wanted.
let startSequence = 0;
// Camera starts run one at a time: they all share one <video> element, and
// stopping a stream also clears that element.
let startQueue: Promise<void> = Promise.resolve();
// False until the browser reveals device ids and labels (camera permission).
let devicesIdentified = false;

function stopScanner() {
	startSequence++;
	controls?.stop();
	controls = null;
	zoomRange.value = null;
}

function getActiveTrack(): MediaStreamTrack | null {
	const stream = videoRef.value?.srcObject as MediaStream | null;
	return stream?.getVideoTracks()?.[0] ?? null;
}

function setupTrackCapabilities() {
	const track = getActiveTrack();
	if (!track || typeof track.getCapabilities !== "function") {
		return;
	}

	const caps = track.getCapabilities() as MediaTrackCapabilities & {
		zoom?: { min: number; max: number; step: number };
	};

	if (caps.zoom) {
		zoomRange.value = caps.zoom;
		zoomLevel.value = caps.zoom.min;
	} else {
		zoomRange.value = null;
	}
}

async function applyZoom(val: number) {
	const track = getActiveTrack();
	if (!track) {
		return;
	}
	try {
		await track.applyConstraints({
			advanced: [{zoom: val}] as unknown as MediaTrackConstraintSet[],
		});
	} catch (e) {
		console.warn("Zoom constraint failed:", e);
	}
}

async function triggerFocus() {
	const track = getActiveTrack();
	if (!track) {
		return;
	}
	try {
		await track.applyConstraints({
			advanced: [{focusMode: "single-shot"}] as unknown as MediaTrackConstraintSet[],
		});
		setTimeout(() => {
			track.applyConstraints({
				advanced: [{focusMode: "continuous"}] as unknown as MediaTrackConstraintSet[],
			}).catch(() => {});
		}, 400);
	} catch {
		// Ignore on browsers/cameras that don't support manual focus triggers
	}
}

async function loadDevices() {
	try {
		const devices = await BrowserMultiFormatReader.listVideoInputDevices();
		devicesIdentified = devices.length > 0 && devices.every((d) => d.deviceId && d.label);
		videoDevices.value = devices.map((d, idx) => ({
			deviceId: d.deviceId,
			label: d.label || `Camera ${idx + 1}`,
		}));

		// Without ids there is nothing to choose between yet, and choosing
		// would throw away the saved camera.
		if (devicesIdentified) {
			const savedExists = videoDevices.value.some((d) => d.deviceId === selectedDeviceId.value);
			if (!savedExists) {
				// Multi-lens phones often expose ultra-wide/macro cameras alongside
				// the main rear camera; prefer a rear camera not labeled ultra-wide/macro.
				const backCameras = videoDevices.value.filter((d) =>
					/back|rear|environment/i.test(d.label)
				);
				const primaryBack =
					backCameras.find((d) => !/ultra|wide|0\.5|0\.6|macro|depth|tele/i.test(d.label)) ||
					backCameras[0] ||
					videoDevices.value[videoDevices.value.length - 1];

				selectedDeviceId.value = primaryBack.deviceId;
			}
		}
	} catch (e) {
		console.warn("Could not enumerate cameras:", e);
	}
}

/** Stops the current camera and starts the selected one once earlier starts have settled. */
function startScanner(): Promise<void> {
	stopScanner();
	const sequence = startSequence;
	const start = startQueue.then(() => openCamera(sequence));
	startQueue = start.catch(() => {});
	return start;
}

/** Opens the camera, unless a later stop or start has replaced this request. */
async function openCamera(sequence: number): Promise<void> {
	const isStale = () => sequence !== startSequence;
	if (isStale() || !videoRef.value) {
		return;
	}
	const openedUnidentified = !devicesIdentified;

	const baseVideoConstraints: MediaTrackConstraints = {
		// Ask for a bigger frame than the getUserMedia default
		// (often 640x480) - EAN-13's narrow bars need more
		// pixels to resolve cleanly. "ideal" so it's just a
		// preference, not a hard requirement.
		width: {ideal: 1920},
		height: {ideal: 1080},
		// Best-effort only: unsupported "advanced" constraints
		// are ignored per spec rather than rejected, so this is
		// safe on browsers (like iOS Safari/Chrome) that don't
		// support focusMode.
		advanced: [{focusMode: "continuous"}] as unknown as MediaTrackConstraintSet[],
	};

	// A saved id can't be checked before the devices are identified, so it is
	// only a preference then: requiring a stale one would fail the start.
	const videoConstraints: MediaTrackConstraints = selectedDeviceId.value && devicesIdentified
		? {...baseVideoConstraints, deviceId: {exact: selectedDeviceId.value}}
		: {...baseVideoConstraints, facingMode: "environment", deviceId: selectedDeviceId.value};

	const onDecode: Parameters<typeof codeReader.decodeFromConstraints>[2] = (result, error) => {
		if (isStale()) {
			return;
		}
		if (result) {
			emit("value", result.getText());
			dialog.value = false;
			stopScanner();
			return;
		}
		// NotFoundException/ChecksumException/FormatException just mean no
		// valid barcode was found in this particular frame, which zxing
		// throws on almost every frame during normal scanning. Anything
		// else is a real decoding problem worth surfacing.
		const isExpectedMiss = error instanceof NotFoundException
			|| error instanceof ChecksumException
			|| error instanceof FormatException;
		if (error && !isExpectedMiss) {
			console.warn("Barcode scan error:", error);
		}
	};

	let started: { stop: () => void };
	try {
		started = await codeReader.decodeFromConstraints({video: videoConstraints}, videoRef.value, onDecode);
	} catch (err) {
		if (isStale()) {
			return;
		}
		throw err;
	}
	if (isStale()) {
		started.stop();
		return;
	}
	controls = started;

	if (openedUnidentified) {
		// Permission is granted now, so the preferred camera can be chosen.
		await loadDevices();
		if (isStale()) {
			return;
		}
		const liveDeviceId = getActiveTrack()?.getSettings().deviceId;
		if (devicesIdentified && liveDeviceId && liveDeviceId !== selectedDeviceId.value) {
			controls.stop();
			controls = null;
			return openCamera(sequence);
		}
	}

	setupTrackCapabilities();
}

async function restartWithSelectedCamera() {
	if (selectedDeviceId.value) {
		localStorage.setItem(STORAGE_KEY, selectedDeviceId.value);
	}
	try {
		await startScanner();
	} catch (err) {
		console.error("Camera switch error:", err);
		errorMessage.value = t(AppLabels.BARCODE_SCANNER_CAMERA_ERROR);
	}
}

function cycleCamera() {
	if (videoDevices.value.length < 2) {
		return;
	}
	const nextIdx = (currentDeviceIndex.value + 1) % videoDevices.value.length;
	selectedDeviceId.value = videoDevices.value[nextIdx].deviceId;
	restartWithSelectedCamera();
}

watch(dialog, async (val) => {
	if (val) {
		errorMessage.value = null;

		// Camera access is blocked outright on an insecure origin (plain
		// HTTP) - fail fast with an actionable message instead of letting
		// getUserMedia throw an opaque error later.
		if (!window.isSecureContext) {
			errorMessage.value = t(AppLabels.BARCODE_SCANNER_INSECURE_CONNECTION);
			return;
		}

		await nextTick();
		if (!videoRef.value) {
			return;
		}

		try {
			await loadDevices();
			// The dialog may have been closed while the cameras were listed.
			if (!dialog.value) {
				return;
			}
			await startScanner();
		} catch (err) {
			console.error("Camera start error:", err);
			errorMessage.value = t(AppLabels.BARCODE_SCANNER_CAMERA_ERROR);
		}
	} else {
		stopScanner();
	}
});

onBeforeUnmount(stopScanner);
</script>

<style scoped lang="scss">
.video-wrapper {
	cursor: pointer;
}

.barcode-reader {
	width: 100%;
	height: 250px;
	object-fit: cover;
	border: 2px dashed var(--pb-border-strong);
	border-radius: 8px;
	overflow: hidden;
}
</style>
