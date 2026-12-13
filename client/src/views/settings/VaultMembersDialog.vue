<template>
	<v-dialog
		v-model="dialog"
		max-width="700"
		:close-on-content-click="false"
	>
		<v-card>
			<v-card-title v-if="vault">{{vault.name}}</v-card-title>
			<v-divider></v-divider>

			<v-card-text>
				<!--
					Gated on `!vault` too, not just `loading`: this dialog
					mounts with modelValue already true (see VaultsCard.vue),
					so load() only starts once this component exists - there's
					a render before `vault` is populated even though `loading`
					starts true, and gating solely on a stale `loading` default
					previously left the dialog rendering nothing at all here.
				-->
				<div v-if="loading || !vault" class="d-flex justify-center my-6">
					<v-progress-circular indeterminate color="primary" />
				</div>

				<template v-else>
					<!-- Settings -->
					<p class="vault-section-title">{{t(AppLabels.VAULT_SETTINGS)}}</p>
					<v-text-field
						v-model="name"
						:label="t(AppLabels.NAME)"
						:disabled="!canManageSettings"
						density="compact"
						variant="outlined"
						hide-details
						class="mb-4"
					></v-text-field>
					<v-textarea
						v-model="description"
						:label="t(AppLabels.DESCRIPTION)"
						:disabled="!canManageSettings"
						density="compact"
						variant="outlined"
						rows="2"
						hide-details
						class="mb-4"
					></v-textarea>
					<div class="settings-row" style="margin-bottom: 8px">
						<div class="settings-row-text">
							<p style="font-size: 14px; font-weight: 530">{{t(AppLabels.VAULT_LOANS)}}</p>
							<p
								class="v-card-subtitle pl-0"
								style="white-space: normal"
							>
								{{t(AppLabels.VAULT_LOANS_DESC)}}
							</p>
						</div>
						<v-switch
							v-model="loansEnabled"
							:disabled="!canManageSettings"
							color="primary"
							density="compact"
							hide-details
						></v-switch>
					</div>

					<div v-if="canManageSettings" class="d-flex justify-end mb-2">
						<v-btn
							:disabled="!settingsDirty || savingSettings"
							:loading="savingSettings"
							color="primary"
							variant="tonal"
							size="small"
							class="text-none"
							@click="saveSettings()"
						>
							{{t(AppLabels.SAVE)}}
						</v-btn>
					</div>

					<v-divider class="my-4"></v-divider>

					<!-- SSO groups -->
					<template v-if="vault.ssoEnabled && canManageSettings">
						<p class="vault-section-title">{{t(AppLabels.VAULT_SSO_GROUPS)}}</p>
						<p class="v-card-subtitle pl-0 mb-2" style="white-space: normal">{{t(AppLabels.VAULT_SSO_GROUPS_DESC)}}</p>
						<div v-for="(group, index) in ssoGroups" :key="index" class="d-flex align-center mb-2" style="gap: 8px">
							<v-text-field
								v-model="group.group_name"
								:label="t(AppLabels.VAULT_SSO_GROUP_NAME)"
								density="compact"
								variant="outlined"
								hide-details
							></v-text-field>
							<v-select
								v-model="group.role"
								:items="ssoRoleItems"
								density="compact"
								variant="outlined"
								hide-details
								style="max-width: 180px"
							></v-select>
							<v-btn icon="mdi-close" variant="text" size="small" @click="ssoGroups.splice(index, 1)"></v-btn>
						</div>
						<div class="d-flex justify-space-between mb-2">
							<v-btn
								variant="text"
								size="small"
								prepend-icon="mdi-plus"
								class="text-none"
								@click="ssoGroups.push({group_name: '', role: null})"
							>
								{{t(AppLabels.VAULT_SSO_GROUP_ADD)}}
							</v-btn>
							<v-btn
								:disabled="!ssoGroupsDirty || !ssoGroupsValid || savingSsoGroups"
								:loading="savingSsoGroups"
								color="primary"
								variant="tonal"
								size="small"
								class="text-none"
								@click="saveSsoGroups()"
							>
								{{t(AppLabels.SAVE)}}
							</v-btn>
						</div>

						<v-divider class="my-4"></v-divider>
					</template>

					<!-- Invite link -->
					<template v-if="canManageMembers">
						<p class="vault-section-title">{{t(AppLabels.VAULT_INVITE)}}</p>
						<p class="v-card-subtitle pl-0 mb-2" style="white-space: normal">{{t(AppLabels.VAULT_INVITE_DESC)}}</p>
						<v-text-field
							:model-value="inviteLink"
							readonly
							density="compact"
							variant="outlined"
							hide-details
							class="mb-4"
						>
							<template v-slot:append-inner>
								<v-icon size="20" style="cursor: pointer" @click="copyInviteLink()">mdi-content-copy</v-icon>
							</template>
						</v-text-field>

						<v-divider class="my-4"></v-divider>
					</template>

					<!-- Members -->
					<p class="vault-section-title">{{t(AppLabels.VAULT_MEMBERS)}}</p>
					<div class="vault-members-list">
						<div
							v-for="member in vault.users"
							:key="member.user_id"
							class="vault-member-row"
						>
							<v-icon size="22" class="vault-member-icon">mdi-account-circle-outline</v-icon>

							<div class="vault-member-text">
								<div class="vault-member-title">
									<span>{{member.name}}</span>
									<v-chip v-if="member.user_id === myUserId" size="x-small" variant="tonal" class="ml-2">{{t(AppLabels.VAULT_YOU)}}</v-chip>
									<v-chip
										v-if="member.status !== VaultUserStatus.ACCEPTED"
										size="x-small"
										:color="member.status === VaultUserStatus.PENDING ? 'warning' : 'error'"
										variant="tonal"
										class="ml-2"
									>
										{{member.status === VaultUserStatus.PENDING ? t(AppLabels.VAULT_STATUS_PENDING) : t(AppLabels.VAULT_STATUS_REJECTED)}}
									</v-chip>
								</div>
								<p class="v-card-subtitle pl-0 vault-member-subtitle">
									{{capitalize(member.role)}}<template v-if="member.role_source === VaultRoleSource.OIDC"> · {{t(AppLabels.VAULT_MANAGED_BY_SSO)}}</template>
								</p>
							</div>

							<template v-if="canManageMembers && member.status === VaultUserStatus.PENDING">
								<v-btn
									icon="mdi-check"
									size="small"
									variant="tonal"
									color="success"
									class="mr-2"
									:loading="actingOnId === member.user_id"
									@click="approveOrReject(member, VaultUserStatus.ACCEPTED)"
								></v-btn>
								<v-btn
									icon="mdi-close"
									size="small"
									variant="tonal"
									color="error"
									:loading="actingOnId === member.user_id"
									@click="approveOrReject(member, VaultUserStatus.REJECTED)"
								></v-btn>
							</template>

							<template v-else>
								<v-select
									v-if="canManageMembers && member.user_id !== myUserId"
									:model-value="roleValueFor(member)"
									:items="roleItems"
									density="compact"
									variant="outlined"
									hide-details
									style="max-width: 260px"
									class="mr-2"
									@update:model-value="(value: number) => changeRole(member, value)"
								></v-select>

								<v-btn
									v-if="canManageMembers || member.user_id === myUserId"
									variant="text"
									size="small"
									color="error"
									class="text-none"
									:loading="actingOnId === member.user_id"
									@click="removeOrLeave(member)"
								>
									{{member.user_id === myUserId ? t(AppLabels.VAULT_LEAVE) : t(AppLabels.REMOVE)}}
								</v-btn>
							</template>
						</div>
					</div>
				</template>
			</v-card-text>

			<v-divider></v-divider>

			<v-card-actions>
				<v-btn
					v-if="canManageSettings"
					variant="text"
					color="error"
					class="text-none"
					@click="deleteVault()"
				>
					{{t(AppLabels.DELETE_VAULT)}}
				</v-btn>
				<v-spacer></v-spacer>
				<v-btn
					variant="text"
					class="text-none"
					@click="dialog = false"
				>
					{{t(AppLabels.CLOSE)}}
				</v-btn>
			</v-card-actions>
		</v-card>
	</v-dialog>

	<!-- Shown when deleting is refused because the vault still has content -
		 lets the caller pick one of their other vaults to move it into first. -->
	<v-dialog v-model="transferDialogVisible" max-width="480" :close-on-content-click="false">
		<v-card>
			<v-card-title>{{t(AppLabels.VAULT_TRANSFER_TITLE)}}</v-card-title>
			<v-divider></v-divider>
			<v-card-text>
				<p class="mb-4" style="white-space: normal">{{t(AppLabels.VAULT_TRANSFER_DESC)}}</p>
				<v-select
					v-model="transferTargetId"
					:items="otherVaults.map((v) => ({title: v.name, value: v.id}))"
					:label="t(AppLabels.VAULT_TRANSFER_TARGET)"
					density="compact"
					variant="outlined"
					hide-details
				></v-select>
			</v-card-text>
			<v-divider></v-divider>
			<v-card-actions>
				<v-spacer></v-spacer>
				<v-btn variant="text" class="text-none" @click="transferDialogVisible = false">{{t(AppLabels.CLOSE)}}</v-btn>
				<v-btn
					variant="tonal"
					color="error"
					class="text-none"
					:disabled="transferTargetId === null"
					:loading="transferring"
					@click="confirmTransferAndDelete()"
				>
					{{t(AppLabels.VAULT_TRANSFER_CONFIRM)}}
				</v-btn>
			</v-card-actions>
		</v-card>
	</v-dialog>
</template>

<script setup lang="ts">
/**
 * Settings > Vaults > "Manage": one vault's full detail - editable
 * name/description/loans setting (if `can_manage_settings`), its
 * shareable invite link (if `can_manage_members` - the only way anyone
 * joins a vault, see VaultJoinView.vue), and its member list with
 * approve/reject for pending join requests, a role picker, and
 * remove/leave. Opened from VaultsCard.vue's per-vault "Manage" button.
 */
import {computed, Ref, ref, watch} from 'vue';
import {useI18n} from "vue-i18n";
import {AppLabels} from "@/plugins/i18n/AppLabels";
import {i18n} from "@/plugins/i18n/i18n";
import {api} from "@/plugins/api";
import {applicationService} from "@/service/ApplicationService";
import {vaultJoinRoute} from "@/router/routes/VaultJoinRoute";
import {appSnackbarController, SnackbarType} from "@/components/appSnackbar/AppSnackbarController";
import {confirmationDialogController} from "@/components/confirmationDialog/ConfirmationDialogController";
import {errorDialogController} from "@/components/errorDialog/ErrorDialogController";
import IVaultInfo from "@vaultisse/types/vault/IVaultInfo";
import IVault from "@vaultisse/types/vault/IVault";
import {IVaultUser, VaultRoleSource, VaultUserStatus} from "@vaultisse/types/vault/IVaultUser";

/**
 * Props of the dialog.
 */
interface Props {
	/** Whether the dialog is open (`v-model`). */
	modelValue: boolean;
	/** Id of the vault to manage. */
	vaultId: number;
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
	(e: 'update:modelValue', value: boolean): void;
	/** Emitted after any change that could affect the vault list/active vault in VaultsCard.vue (rename, delete, leave). */
	(e: 'changed'): void;
}>();

/** Two-way binding of the dialog's open state. */
const dialog = computed({
	get: () => props.modelValue,
	set: (val: boolean) => emit('update:modelValue', val),
});

/** True while the vault is being loaded. */
const loading: Ref<boolean> = ref(true);
/** The loaded vault with its members and roles, or null before loading. */
const vault: Ref<IVaultInfo | null> = ref(null);

/** Editable vault name. */
const name: Ref<string> = ref("");
/** Editable vault description. */
const description: Ref<string> = ref("");
/** Editable "loans enabled" switch. */
const loansEnabled: Ref<boolean> = ref(false);
/** True while the general settings are being saved. */
const savingSettings: Ref<boolean> = ref(false);

/** Id of the member an action is running for (spinner), or null. */
const actingOnId: Ref<number | null> = ref(null);

/** The signed-in user's other vaults, valid destinations when deleting a vault that still has content. */
const otherVaults: Ref<IVault[]> = ref([]);
/** Whether the dialog to pick the vault to transfer content to is open. */
const transferDialogVisible: Ref<boolean> = ref(false);
/** Vault chosen as the transfer destination. */
const transferTargetId: Ref<number | null> = ref(null);
/** True while the transfer and deletion is running. */
const transferring: Ref<boolean> = ref(false);

/**
 * The signed-in user's id.
 */
const myUserId = applicationService.getUser().getId();

/** The signed-in user's membership in this vault. */
const myMembership = computed(() => vault.value?.users.find((u) => u.user_id === myUserId) ?? null);
/** The definition (permissions) of the signed-in user's role. */
const myRoleDefinition = computed(() => vault.value?.roles.find((r) => r.name === myMembership.value?.role) ?? null);
/** Whether the signed-in user may change the vault's settings. */
const canManageSettings = computed(() => myRoleDefinition.value?.can_manage_settings ?? false);
/** Whether the signed-in user may invite, approve and remove members. */
const canManageMembers = computed(() => myRoleDefinition.value?.can_manage_members ?? false);

/**
 * Items of the role pickers.
 */
const roleItems = computed(() => (vault.value?.roles ?? [])
	// The borrower role only exists in vaults that have loans turned on.
	.filter((r) => r.name !== 'borrower' || vault.value?.loansEnabled)
	.map((r) => ({title: capitalize(r.name), value: r.code})));

/** Roles an SSO group can grant: not "restricted", which the sync only assigns itself. */
const ssoRoleItems = computed(() => roleItems.value.filter((r) => r.title !== 'Restricted'));

/** Editable copy of the vault's SSO group -> role mapping. */
const ssoGroups: Ref<{group_name: string; role: number | null}[]> = ref([]);
/** True while the SSO group mapping is being saved. */
const savingSsoGroups: Ref<boolean> = ref(false);

/**
 * Whether the SSO group mapping differs from the saved one.
 */
const ssoGroupsDirty = computed(() => {
	const saved = vault.value?.ssoGroups ?? [];
	return ssoGroups.value.length !== saved.length
		|| ssoGroups.value.some((g, i) => g.group_name !== saved[i].group_name || g.role !== saved[i].role);
});

/**
 * Whether every SSO group row has a name and a role.
 */
const ssoGroupsValid = computed(() => ssoGroups.value.every((g) => g.group_name.trim().length > 0 && g.role !== null));

/**
 * Whether the general settings differ from the saved ones.
 */
const settingsDirty = computed(() => {
	if (!vault.value) return false;
	return name.value !== vault.value.name
		|| description.value !== (vault.value.description ?? "")
		|| loansEnabled.value !== vault.value.loansEnabled;
});

/**
 * Invitation link of the vault, to share with people who should join.
 */
const inviteLink = computed(() => vault.value ? `${window.location.origin}/app${vaultJoinRoute.getPath(vault.value.invitationUuid)}` : "");

// immediate: true - VaultsCard.vue mounts this component with modelValue
// already true (it sets managingVaultId and manageDialog in the same
// tick), so on the very first "Manage" click there's no false->true
// transition for a plain watch to ever see. Without this, load() never
// ran and the dialog rendered blank (v-card is gated on v-if="vault").
watch(() => props.modelValue, (open) => {
	if (open) {
		load();
	}
}, {immediate: true});

/**
 * Loads the vault from the server and resets the editable fields to its values.
 */
async function load() {
	try {
		loading.value = true;
		vault.value = await api.vaults.get(props.vaultId);
		name.value = vault.value.name;
		description.value = vault.value.description ?? "";
		loansEnabled.value = vault.value.loansEnabled;
		ssoGroups.value = vault.value.ssoGroups.map((g) => ({group_name: g.group_name, role: g.role}));
	} finally {
		loading.value = false;
	}
}

/**
 * Upper-cases the first letter of a string (role names).
 * @param value The text to capitalize.
 * @returns The capitalized text.
 */
function capitalize(value: string): string {
	return value.length > 0 ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

/**
 * The role picker's current value for a member - matched by role *name*
 * (`IVaultUser.role`) against the fetched role definitions, since the
 * member row itself only carries the name, not the numeric code.
 */
function roleValueFor(member: IVaultUser): number | undefined {
	return vault.value?.roles.find((r) => r.name === member.role)?.code;
}

/**
 * Saves name, description and loans switch, then reloads the vault.
 */
async function saveSettings() {
	if (!vault.value) return;
	try {
		savingSettings.value = true;
		await api.vaults.update(vault.value.id, name.value.trim(), description.value.trim() || undefined, loansEnabled.value);
		if (vault.value.id === applicationService.getUser().getActiveVaultId()) {
			applicationService.setLoansEnabled(loansEnabled.value);
		}
		appSnackbarController.show({message: i18n.global.t(AppLabels.SNACKBAR_VAULT_UPDATED)});
		emit('changed');
		await load();
	} finally {
		savingSettings.value = false;
	}
}

/**
 * Saves the SSO group -> role mapping; takes effect for each user at their next SSO login.
 */
async function saveSsoGroups() {
	if (!vault.value) return;
	try {
		savingSsoGroups.value = true;
		await api.vaults.setSsoGroups(vault.value.id, ssoGroups.value.map((g) => ({group_name: g.group_name.trim(), role: g.role as number})));
		appSnackbarController.show({message: i18n.global.t(AppLabels.SNACKBAR_VAULT_UPDATED)});
		await load();
	} finally {
		savingSsoGroups.value = false;
	}
}

/**
 * Copies the invitation link to the clipboard.
 */
async function copyInviteLink() {
	try {
		await navigator.clipboard.writeText(inviteLink.value);
		appSnackbarController.show({message: i18n.global.t(AppLabels.SNACKBAR_INVITE_LINK_COPIED)});
	} catch (e) {
		console.error("Error while copying invite link", e);
	}
}

/**
 * Approves or rejects a pending member.
 * @param member The member.
 * @param status The new status.
 */
async function approveOrReject(member: IVaultUser, status: VaultUserStatus) {
	if (!vault.value) return;
	try {
		actingOnId.value = member.user_id;
		await api.vaults.updateMember(vault.value.id, member.user_id, {status});
		appSnackbarController.show({message: i18n.global.t(AppLabels.SNACKBAR_MEMBER_UPDATED)});
		await load();
	} finally {
		actingOnId.value = null;
	}
}

/**
 * Changes a member's role.
 * @param member The member.
 * @param role The new role code.
 */
async function changeRole(member: IVaultUser, role: number) {
	if (!vault.value) return;
	try {
		actingOnId.value = member.user_id;
		await api.vaults.updateMember(vault.value.id, member.user_id, {role});
		appSnackbarController.show({message: i18n.global.t(AppLabels.SNACKBAR_MEMBER_UPDATED)});
		await load();
	} finally {
		actingOnId.value = null;
	}
}

/**
 * Asks for confirmation, then removes the member or, for the signed-in user, leaves the vault.
 * @param member The member to remove.
 */
function removeOrLeave(member: IVaultUser) {
	if (!vault.value) return;
	const isSelf = member.user_id === myUserId;

	confirmationDialogController.showDialog(
		isSelf ? t(AppLabels.VAULT_LEAVE) : t(AppLabels.VAULT_REMOVE_MEMBER),
		isSelf ? t(AppLabels.VAULT_LEAVE_DESC) : t(AppLabels.VAULT_REMOVE_MEMBER_DESC, {name: member.name}),
		isSelf ? t(AppLabels.VAULT_LEAVE) : t(AppLabels.REMOVE)
	).then(async () => {
		try {
			actingOnId.value = member.user_id;
			await api.vaults.removeMember(vault.value!.id, member.user_id);
			appSnackbarController.show({message: i18n.global.t(isSelf ? AppLabels.SNACKBAR_VAULT_LEFT : AppLabels.SNACKBAR_MEMBER_REMOVED)});
			if (isSelf) {
				emit('changed');
				dialog.value = false;
				return;
			}
			await load();
		} finally {
			actingOnId.value = null;
		}
	});
}

/**
 * Deletes the vault, unless it still owns content - checked upfront via
 * getVaults()/removeVault() ordering on the server (see
 * VaultService.deleteVault): if the caller has no other vault at all,
 * there's nowhere to transfer content into, so that's reported directly
 * without even attempting the delete; otherwise a 409 here can only mean
 * "still has content", and the transfer picker (already knowing which
 * vaults are valid destinations) is opened instead.
 */
function deleteVault() {
	if (!vault.value) return;

	confirmationDialogController.showDialog(
		t(AppLabels.DELETE_VAULT),
		t(AppLabels.DELETE_VAULT_DESC),
		t(AppLabels.DELETE)
	).then(async () => {
		otherVaults.value = (await api.vaults.list()).filter((v) => v.id !== vault.value!.id);
		if (otherVaults.value.length === 0) {
			appSnackbarController.show({message: i18n.global.t(AppLabels.VAULT_DELETE_ONLY_VAULT), type: SnackbarType.ERROR});
			return;
		}

		try {
			await api.vaults.remove(vault.value!.id);
			finishDelete();
		} catch (e: any) {
			if (e.response?.status === 409) {
				transferTargetId.value = otherVaults.value[0].id;
				transferDialogVisible.value = true;
				return;
			}
			errorDialogController.showDialog(e);
		}
	});
}

/**
 * Retries the delete with the picked destination vault, after the vault
 * still had content (see deleteVault()) - the server moves everything into
 * it (deduping same-named categories/authors/customer groups) before
 * removing the now-empty source vault.
 */
async function confirmTransferAndDelete() {
	if (!vault.value || transferTargetId.value === null) return;
	try {
		transferring.value = true;
		await api.vaults.remove(vault.value.id, transferTargetId.value);
		transferDialogVisible.value = false;
		finishDelete();
	} catch (e: any) {
		errorDialogController.showDialog(e);
	} finally {
		transferring.value = false;
	}
}

/**
 * Shared success path for both deleteVault() and confirmTransferAndDelete().
 */
function finishDelete() {
	appSnackbarController.show({message: i18n.global.t(AppLabels.SNACKBAR_VAULT_DELETED)});
	emit('changed');
	dialog.value = false;
}
</script>

<style scoped lang="scss">
.settings-row {
	display: flex;
	align-items: center;
	width: 100%;
	min-width: 0;
}

.settings-row-text {
	flex: 1;
	padding-right: 80px;
	min-width: 0;
}

.vault-section-title {
	font-size: 13px;
	font-weight: 600;
	text-transform: uppercase;
	letter-spacing: 0.04em;
	color: var(--pb-text-muted);
	margin: 0 0 10px;
}

.vault-members-list {
	display: flex;
	flex-direction: column;
	gap: 4px;
}

.vault-member-row {
	display: flex;
	align-items: center;
	gap: 14px;
	padding: 10px 0;
	border-bottom: 1px solid var(--pb-border);
}

.vault-member-row:last-child {
	border-bottom: none;
	padding-bottom: 0;
}

.vault-member-icon {
	color: var(--pb-text-muted);
	flex-shrink: 0;
}

.vault-member-text {
	flex: 1;
	min-width: 0;
}

.vault-member-title {
	display: flex;
	align-items: center;
	font-size: 14px;
	font-weight: 530;
	color: var(--pb-text);
}

.vault-member-subtitle {
	margin: 2px 0 0;
	font-size: 12px;
}

@media (max-width: 600px) {
	.vault-member-row {
		flex-wrap: wrap;
	}
}
</style>
