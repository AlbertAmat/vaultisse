/**
 * Preview of a vault reachable via its invitation link, shown before the
 * caller decides to request to join it (see `GET /vault/invite/:uuid` and
 * VaultJoinView.vue).
 */
export default interface IVaultInvitePreview {
    /** Vault id. */
    id: number;
    /** Vault name shown on the join page. */
    name: string;
    /** Vault description, or null. */
    description: string | null;
}
