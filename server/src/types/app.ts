import {UserProfile} from "./user";

/**
 * A category in the policy: an id and the name shown in the pickers.
 */
export interface AppPolicyCategory {
    /** Category id. */
    id: number;
    /** Category name. */
    name: string;
}

/**
 * A customer (borrower) in the policy, for the borrower picker.
 */
export interface AppPolicyCustomer {
    /** Customer id. */
    id: number;
    /** Customer name. */
    name: string;
}

/** A vault member with borrow permission - the vault-member half of the borrower picker. */
export interface AppPolicyBorrowingMember {
    /** User id. */
    id: number;
    /** Display name. */
    name: string;
}

/**
 * A language the UI and the book forms offer.
 */
export interface AppPolicyLanguage {
    /** Language code, e.g. `en`. */
    code: string;
    /** Language name in its own language. */
    name: string;
}

/**
 * A book format (paperback, hardcover, ebook, ...).
 */
export interface AppPolicyFormat {
    /** Format id. */
    id: number;
    /** Format name. */
    name: string;
}

/**
 * A shelf, room or other place where books are kept.
 */
export interface AppPolicyLocation {
    /** Location id. */
    id: number;
    /** Location name. */
    name: string;
    /** Optional longer description. */
    description: string | null;
    /** True for the location pre-selected when adding books. */
    default: boolean;
}

/** The caller's permissions in their active vault, so the UI can hide actions the server would reject. */
export interface AppPolicyVaultPermissions {
    /** May borrow books (and see own loans). */
    canBorrow: boolean;
    /** May change the catalog (books, copies, authors, categories, locations, customers, loans). */
    canEditCatalog: boolean;
    /** May invite, change and remove members. */
    canManageMembers: boolean;
    /** May change the vault's settings. */
    canManageSettings: boolean;
}

/**
 * Everything the client needs after sign-in, returned by `GET /app/policy`: who the user is, what
 * they may do and the lookup lists for forms and filters.
 */
export interface AppPolicy {
    /** The signed-in user's profile. */
    user: UserProfile;
    /** Categories of the active vault. */
    categories: AppPolicyCategory[];
    /** Languages that can be chosen for books and the interface. */
    languages: AppPolicyLanguage[];
    /** Book formats. */
    formats: AppPolicyFormat[];
    /** Locations of the active vault. */
    locations: AppPolicyLocation[];
    /** Customers of the active vault, for the borrower picker. */
    customers: AppPolicyCustomer[];
    /** Vault members who may borrow, for the borrower picker. */
    borrowingMembers: AppPolicyBorrowingMember[];
    /** What the user may do in the active vault. */
    vaultPermissions: AppPolicyVaultPermissions;
    /** Whether the caller's active vault uses loans (Loans/Customers pages, booked stock status, borrower role). */
    loansEnabled: boolean;
    /** Whether the caller is in a single vault and is its only member, so member-facing pages like "My loans" are pointless. */
    soloUser: boolean;
    /** Translated interface texts for the user's language, by label code. */
    labels: Record<string, string>;
    /** Largest import file the server accepts, in megabytes. */
    maxImportFileSizeMb: number;
}
