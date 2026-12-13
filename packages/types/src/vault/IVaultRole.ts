/**
 * A fixed vault role definition (readonly/borrower/normal/admin) and its
 * permissions, as returned by `GET /vault/roles` (see
 * server/src/routes/VaultRoute.ts). `rank` (not `code`) is what "most
 * permissive" comparisons should sort on - `code` values don't sort in
 * permission order.
 */
export interface IVaultRole {
    /** Matches `vault_roles.code` (the server's `VaultRoleCode` enum). */
    code: number;
    /** Role name (e.g. "admin"). */
    name: string;
    /** Sort key from least to most permissive - use this, not `code`, to compare roles. */
    rank: number;
    /** Whether holders can take out books. */
    can_borrow: boolean;
    /** Whether holders can add and edit catalog entries. */
    can_edit_catalog: boolean;
    /** Whether holders can invite, accept and remove members. */
    can_manage_members: boolean;
    /** Whether holders can change the vault's settings. */
    can_manage_settings: boolean;
}
