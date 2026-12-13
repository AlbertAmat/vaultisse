import {VaultRoleSource, VaultUserStatus} from "@vaultisse/types/vault/IVaultUser";

/**
 * A vault: a separate library with its own books, members and settings.
 */
export interface Vault {
    /** Vault id. */
    id: number;
    /** Vault name. */
    name: string;
    /** Description of the vault. */
    description: string;
}

/**
 * A vault with everything the members' settings page shows.
 */
export interface VaultInfo extends Vault {
    /** Random id used in the invitation link, so people can ask to join without knowing the numeric id. */
    invitationUuid: string;
    /** Whether the loans feature (customers, loans, borrower role) is on for the vault. */
    loansEnabled: boolean;
    /** Whether SSO is enabled on the server, i.e. whether the SSO group mapping can be used. */
    ssoEnabled: boolean;
    /** SSO groups that give access to this vault, each with the role it grants. */
    ssoGroups: VaultSsoGroup[];
    /** When the vault was created (ISO timestamp). */
    dateCreated: string;
    /** Members of the vault, including pending requests. */
    users: VaultUser[];
    /** Roles that can be assigned in the vault. */
    roles: VaultRole[];
}

/**
 * Maps a single sign-on group of the identity provider to a vault role.
 */
export interface VaultSsoGroup {
    /** Group name as the provider sends it. */
    group_name: string;
    /** `vault_roles.code` granted to members of the group. */
    role: number;
}

/**
 * A member of a vault.
 */
export interface VaultUser {
    /** Account id. */
    user_id: number;
    /** Display name. */
    name: string;
    /** Name of the member's role. */
    role: string;
    /** Membership state: pending, active or refused. */
    status: VaultUserStatus;
    /** Whether the role was set by hand or comes from an SSO group, in which case the provider controls it. */
    role_source: VaultRoleSource;
    /** When the membership was created (ISO timestamp). */
    date_created: string;
}

/** Matches `vault_roles.code` (see assets/db/upgrade/1.3.0.sql) - values don't sort in permission order, use `rank` for that. */
export enum VaultRoleCode {
    /** Normal member: can borrow books and edit the catalog. */
    NORMAL = 0,
    /** Vault administrator: can also manage the members and the vault's settings. */
    ADMIN = 1,
    /** Borrower: can only take out books. */
    BORROWER = 2,
    /** Read-only member: can look but not change or borrow anything. */
    READONLY = 3,
    /** Lost their SSO groups while still holding loans: can't take out new books, existing loans stay tracked. */
    RESTRICTED = 4
}

/**
 * A role that can be assigned in a vault, with its permissions.
 */
export interface VaultRole {
    /** Role code, see {@link VaultRoleCode}. */
    code: number;
    /** Role name shown in the interface. */
    name: string;
    /** Position in the permission order (higher means more permissions). */
    rank: number;
    /** Whether the role may borrow books. */
    can_borrow: boolean;
    /** Whether the role may change the catalog. */
    can_edit_catalog: boolean;
    /** Whether the role may manage members. */
    can_manage_members: boolean;
    /** Whether the role may change the vault settings. */
    can_manage_settings: boolean;
}

/** A caller's own standing in a vault - `vault_users` joined to its `vault_roles` permissions. */
export interface VaultMembership {
    /** Role code of the member. */
    role: number;
    /** Membership state. */
    status: VaultUserStatus;
    /** Whether the role may borrow books. */
    can_borrow: boolean;
    /** Whether the role may change the catalog. */
    can_edit_catalog: boolean;
    /** Whether the role may manage members. */
    can_manage_members: boolean;
    /** Whether the role may change the vault settings. */
    can_manage_settings: boolean;
}

/**
 * The caller's effective permissions in their active vault, attached to
 * `req.vaultPermissions` by AuthMiddleware and checked per route by
 * `requireVaultPermission` (see middlewares/VaultPermissionMiddleware.ts).
 */
export interface VaultPermissions {
    /** May borrow books. */
    canBorrow: boolean;
    /** May change the catalog. */
    canEditCatalog: boolean;
    /** May manage members. */
    canManageMembers: boolean;
    /** May change the vault settings. */
    canManageSettings: boolean;
}

/**
 * The settings of a vault an admin may change.
 */
export interface VaultUpdateFields {
    /** New vault name. */
    name: string;
    /** New description. */
    description: string;
    /** Whether to turn the loans feature on. */
    loansEnabled: boolean;
}

/** Preview of a vault reachable via its `invitation_uuid`, shown before the caller decides to request to join. */
export interface VaultInvitePreview {
    /** Vault id. */
    id: number;
    /** Vault name. */
    name: string;
    /** Vault description. */
    description: string;
}
