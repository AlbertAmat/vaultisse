/**
 * Entry point of the package: wires one instance of every resource service
 * to a shared axios instance.
 *
 * @example
 * const api = createApiClient({baseURL: "https://books.example.com"});
 * const book = await api.books.getBook(12);
 */
import type {AxiosInstance} from "axios";
import {createHttpClient, HttpClientOptions} from "./http";
import {AppService} from "./AppService";
import {AuthorsService} from "./AuthorsService";
import {BookService} from "./BookService";
import {CategoriesService} from "./CategoriesService";
import {CustomerGroupService} from "./CustomerGroupService";
import {CustomersService} from "./CustomersService";
import {DashboardService} from "./DashboardService";
import {ImportService} from "./ImportService";
import {LoansService} from "./LoansService";
import {LocationsService} from "./LocationsService";
import {SearchService} from "./SearchService";
import {UserService} from "./UserService";
import {VaultService} from "./VaultService";

/**
 * The full set of typed API services for the library app, one property per feature area.
 * Create it with the factory exported from this module and share a single instance.
 */
export interface ApiClient {
    /** The underlying axios instance, for requests no service covers. */
    http: AxiosInstance;
    /** Server-wide info and authentication (login, logout, OIDC, sessions). */
    app: AppService;
    /** Authors: search, lookup, create, edit, delete. */
    authors: AuthorsService;
    /** Books and their physical copies (stocks). */
    books: BookService;
    /** Book categories. */
    categories: CategoriesService;
    /** Customer groups (the tree customers are filed under). */
    customerGroups: CustomerGroupService;
    /** Customers (library members), cards and loan history. */
    customers: CustomersService;
    /** Dashboard statistics. */
    dashboard: DashboardService;
    /** Importing and exporting books from CSV and other sources. */
    imports: ImportService;
    /** Loans: lending, returning and history. */
    loans: LoansService;
    /** Shelf locations. */
    locations: LocationsService;
    /** Catalog search and sorting. */
    search: SearchService;
    /** The signed-in user's profile, settings and activity log. */
    users: UserService;
    /** Vaults (libraries), their members, invites and roles. */
    vaults: VaultService;
}

/**
 * Create an API client.
 * @param options Either {@link HttpClientOptions} (an axios instance is created), or an existing axios instance.
 * @returns Every resource service bound to one axios instance.
 */
export function createApiClient(options: HttpClientOptions | AxiosInstance = {}): ApiClient {
    const http = typeof options === "function" ? options : createHttpClient(options);

    return {
        http,
        app: new AppService(http),
        authors: new AuthorsService(http),
        books: new BookService(http),
        categories: new CategoriesService(http),
        customerGroups: new CustomerGroupService(http),
        customers: new CustomersService(http),
        dashboard: new DashboardService(http),
        imports: new ImportService(http),
        loans: new LoansService(http),
        locations: new LocationsService(http),
        search: new SearchService(http),
        users: new UserService(http),
        vaults: new VaultService(http),
    };
}
