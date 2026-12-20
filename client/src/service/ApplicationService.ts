// Vue reactivity utilities
import {IBorrowingMember} from "@vaultisse/types/book/IBorrower";
import { ref, Ref } from "vue";

// API response type for the application policy endpoint
import IPolicyResponse from "@vaultisse/types/IPolicyResponse";

// Data models used throughout the app
import Language from "@/model/language/Language";
import Category from "@/model/category/Category";
import Location from "@/model/location/Location";
import Format from "@/model/format/Format";
import User from "@/model/user/User";
import Customer from "@/model/customer/Customer";

// Axios instance configured with interceptors and base URL
import {api} from "@/plugins/api";
import {i18n} from "@/plugins/i18n/i18n";

/**
 * ApplicationService is a central store-like service
 * that fetches and provides global application data:
 *   - Current user
 *   - Customers
 *   - Categories
 *   - Languages
 *   - Formats
 *   - Locations
 *
 * It maintains loading and error states to help manage UI feedback.
 */
export class ApplicationService {

    /**
     * Reactive loading flag to indicate if the policy data is being fetched.
     * @private
     */
    private m_loading: Ref<boolean> = ref(true);

    /**
     * Resolves once the first policy fetch has finished (successfully or not), so code that
     * needs the user or their permissions - e.g. the router guard on a cold page load - can wait for it.
     * @private
     */
    private m_ready: Promise<void>;

    /** Resolves `m_ready`. @private */
    private m_resolveReady!: () => void;

    /**
     * Stores any error encountered during data fetching.
     * @private
     */
    private m_error: Error | null;

    /**
     * Logged-in user data.
     * @private
     */
    private m_user!: User;

    /**
     * List of customers retrieved from the policy.
     * @private
     */
    private m_customer: Customer[];

    /**
     * Vault members who can borrow, retrieved from the policy.
     * @private
     */
    private m_borrowingMembers: IBorrowingMember[] = [];

    /**
     * Whether the caller's role in the active vault can edit the catalog (books, stocks, reading status).
     * @private
     */
    private m_canEditCatalog = false;

    /**
     * Whether the caller's role in the active vault can borrow books (everyone but readonly).
     * @private
     */
    private m_canBorrow = false;

    /**
     * Whether the active vault uses loans. Reactive so the menu and pages follow a change made in the vault settings.
     * @private
     */
    private m_loansEnabled = ref(false);

    /**
     * Whether the caller is in a single vault and is its only member.
     * @private
     */
    private m_soloUser = false;

    /**
     * List of available languages in the application.
     * @private
     */
    private m_languages: Language[];

    /**
     * List of available categories.
     * @private
     */
    private m_categories: Category[];

    /**
     * List of available formats for books/media.
     * @private
     */
    private m_formats: Format[];

    /**
     * List of available physical locations (e.g., stores, libraries).
     * @private
     */
    private m_locations: Location[];

    /**
     * Max accepted size, in MB, for a `POST /import/library` upload.
     * @private
     */
    private m_maxImportFileSizeMb: number;

    /**
     * Initializes default empty states and error handling.
     */
    public constructor() {
        this.m_error = null;
        this.m_customer = [];
        this.m_languages = [];
        this.m_locations = [];
        this.m_categories = [];
        this.m_formats = [];
        this.m_maxImportFileSizeMb = 0;
        this.m_ready = new Promise<void>((resolve) => this.m_resolveReady = resolve);
    }

    /**
     * Fetches the application policy data from the backend.
     * This includes user info, customers, categories, languages, formats, and locations.
     * Populates local state for the entire app to consume.
     */
    public async fetchPolicy() {
        try {
            this.m_loading.value = true;
            const data: IPolicyResponse = await api.app.getPolicy();

            // Populate local state with typed model instances
            this.m_user = new User(data.user);
            this.m_customer = data.customers.map((customer) => new Customer(customer));
            this.m_borrowingMembers = data.borrowingMembers ?? [];
            this.m_canEditCatalog = data.vaultPermissions?.canEditCatalog ?? false;
            this.m_canBorrow = data.vaultPermissions?.canBorrow ?? false;
            this.m_loansEnabled.value = data.loansEnabled ?? false;
            this.m_soloUser = data.soloUser ?? false;
            this.m_categories = data.categories.map((category) => new Category(category));
            this.m_languages = data.languages.map((lang) => new Language(lang));
            this.m_formats = data.formats.map((format) => new Format(format));
            this.m_locations = data.locations.map((location) => new Location(location));
            this.m_maxImportFileSizeMb = data.maxImportFileSizeMb;

            // Set i18n locale
            //@ts-ignore
            i18n.global.locale.value = this.m_user.getLanguage();
            i18n.global.setLocaleMessage(this.m_user.getLanguage(), data.labels);
        } catch (e: any) {
            const error = e as Error;
            console.error("Error while fetching application policy.", e);
            this.m_error = error;
        } finally {
            this.m_loading.value = false;
            this.m_resolveReady();
        }
    }

    /**
     * Resolves once the first policy fetch has finished. Check `hasError()` afterwards: the fetch may have failed.
     */
    public whenReady(): Promise<void> {
        return this.m_ready;
    }

    /**
     * Indicates whether the service is currently loading data.
     */
    public isLoading(): boolean {
        return this.m_loading.value;
    }

    /**
     * Returns true if an error occurred during the last fetch.
     */
    public hasError(): boolean {
        return this.m_error != null;
    }

    /**
     * Retrieves the stored error object, if any.
     */
    public getError(): Error | null {
        return this.m_error;
    }

    /**
     * Retrieves the currently logged-in user.
     */
    public getUser(): User {
        return this.m_user;
    }

    /**
     * Retrieves the list of customers.
     */
    public getCustomers(): Customer[] {
        return this.m_customer;
    }

    /**
     * Whether the caller can edit the catalog in the active vault (false for readonly and borrower roles).
     */
    public canEditCatalog(): boolean {
        return this.m_canEditCatalog;
    }

    /**
     * Whether the caller can borrow books in the active vault (false for readonly).
     */
    public canBorrow(): boolean {
        return this.m_canBorrow;
    }

    /**
     * Whether the active vault uses loans: the Loans and Customers pages, the booked stock status and the borrower role.
     */
    public isLoansEnabled(): boolean {
        return this.m_loansEnabled.value;
    }

    /**
     * Applies a loans setting changed in the vault settings without refetching the whole policy.
     * @param loansEnabled New value for the active vault.
     */
    public setLoansEnabled(loansEnabled: boolean): void {
        this.m_loansEnabled.value = loansEnabled;
    }

    /**
     * Whether the "My loans" page is offered: loans are on, the caller can borrow, and they share a library with someone.
     */
    public hasMyLoans(): boolean {
        return this.canBorrow() && this.isLoansEnabled() && !this.m_soloUser;
    }

    /**
     * Retrieves the vault members who can borrow books.
     */
    public getBorrowingMembers(): IBorrowingMember[] {
        return this.m_borrowingMembers;
    }

    /**
     * Retrieves the full list of categories.
     */
    public getCategories(): Category[] {
        return this.m_categories;
    }

    /**
     * Finds a category by its ID.
     * @param id - Category ID to search for. Returns undefined if not found or null.
     */
    public getCategory(id: number | null): Category | undefined {
        if (!id) {
            return undefined;
        }
        return this.m_categories.find((category) => category.getCategoryId() === id);
    }

    /**
     * Names of the given categories, skipping ids that no longer exist.
     * @param ids - Category ids.
     */
    public getCategoryNames(ids: number[]): string[] {
        return ids.map((id) => this.getCategory(id)?.getCategoryName()).filter((name): name is string => !!name);
    }

    /**
     * Replaces the current categories list with a new one.
     * Useful when categories are updated or re-fetched.
     * @param items New full list of categories.
     */
    public setCategories(items: Category[]) {
        this.m_categories = items;
    }

    /**
     * Retrieves the list of available languages.
     */
    public getLanguages(): Language[] {
        return this.m_languages;
    }

    /**
     * Finds a language by its code.
     * @param code - Language code to search for. Returns undefined if not found or null.
     */
    public getLanguage(code: string | null): Language | undefined {
        if (!code) {
            return undefined;
        }
        return this.m_languages.find((language) => language.getLanguageCode() === code);
    }

    /**
     * Checks if there are any available formats.
     */
    public hasFormats(): boolean {
        return this.m_formats.length > 0;
    }

    /**
     * Finds a format by its ID.
     * @param id - Format ID to search for.
     */
    public getFormat(id: number): Format | undefined {
        return this.m_formats.find((format) => format.getFormatId() === id);
    }

    /**
     * Retrieves the list of all formats.
     */
    public getFormats(): Format[] {
        return this.m_formats;
    }

    /**
     * Retrieves the list of all locations.
     */
    public getLocations(): Location[] {
        return this.m_locations;
    }

    /**
     * Replaces the current locations list with a new one.
     * @param items New full list of locations.
     */
    public setLocations(items: Location[]) {
        this.m_locations = items;
    }

    /**
     * Retrieves the user's default location, if one is set.
     */
    public getDefaultLocation(): Location | undefined {
        return this.m_locations.find((location) => location.isDefault());
    }

    /**
     * Max accepted size, in MB, for a `POST /import/library` upload - use
     * this instead of hardcoding a copy of the server's limit, which can
     * silently drift out of sync with it.
     */
    public getMaxImportFileSizeMb(): number {
        return this.m_maxImportFileSizeMb;
    }
}

/**
 * Singleton instance of ApplicationService for use across the application.
 */
export const applicationService = new ApplicationService();
