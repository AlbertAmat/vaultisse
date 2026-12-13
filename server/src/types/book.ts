import type {SearchExtraFilters} from "@vaultisse/types/search/SearchExtraFilters";
import {BookStockStatusEnum} from "@vaultisse/types/book/IBookStock";
import {ReadingStatusEnum} from "@vaultisse/types/book/IReadingStatus";
import {SortType} from "@vaultisse/types/search/SortType";

/**
 * An author as attached to a book.
 */
export interface BookAuthor {
    /** Author id. */
    id: number;
    /** Author name. */
    name: string;
}

/**
 * A book as listed in the search results.
 */
export interface BookSearchResult {
    /** Book id. */
    id: number;
    /** Book title. */
    name: string;
    /** Cover image (URL or data URI). */
    image_url: string | null;
    /** ISBN, if recorded. */
    isbn: string | null;
    /** Category id, or null when the book has none. */
    category_id: number | null;
    /** Language code of the text. */
    language_code: string | null;
    /** The caller's own reading status of the book, or null when none was set. */
    reading_status: ReadingStatusEnum | null;
    /** Authors of the book. */
    authors: BookAuthor[];
}

/**
 * What the search endpoint was asked for.
 */
export interface BookSearchFilter {
    /** Free-text query matched against title, author and ISBN. */
    query?: string;
    /** Only books of these categories. */
    categoryId?: number[];
    /** Named filters such as `HAS_STOCK`, `ON_LOAN` or `RECENT` (see SearchFilter). */
    filters: string[];
    /** Only books added from this date on (`YYYY-MM-DD`). */
    dateFrom?: string;
    /** Only books added up to this date (`YYYY-MM-DD`). */
    dateTo?: string;
    /** Further filters: authors, languages, formats, locations and years. */
    extra?: SearchExtraFilters;
    /** Sort order of the results. */
    sort: SortType;
    /** Page number, starting at 1. */
    page: number;
}

/**
 * The numbers shown in the filter chips of the search page.
 */
export interface BookCounters {
    /** All books. */
    total: number;
    /** Books added in the last 30 days. */
    recent: number;
    /** Books with at least one copy on loan. */
    onLoan: number;
    /** Books without any copy. */
    noStock: number;
    /** Books on the caller's "want to read" shelf. */
    wantToRead: number;
    /** Books the caller is currently reading. */
    currentlyReading: number;
}

/**
 * One copy of a book as shown on the book page.
 */
export interface BookStockDetail {
    /** Copy id. */
    id: number;
    /** Code of the copy (printed on its label). */
    code: string;
    /** Status of the copy (available, booked, ...). */
    status: BookStockStatusEnum;
    /** Id of the location where the copy is kept. */
    location_id: number | null;
    /** Name of that location. */
    location_name: string | null;
    /** Customer the copy is lent to, if any. */
    customer_id: number | null;
    /** Set when booked to a vault member instead of a customer. */
    member_user_id: number | null;
    /** The customer's or member's name. */
    customer_name: string | null;
    /** When the barcode label was last printed, or null if never. */
    label_printed_at: Date | null;
}

/**
 * Metadata of an ebook file; the file's bytes are fetched separately.
 */
export interface BookFileMeta {
    /** File id. */
    id: number;
    /** Ebook format. */
    file_type: "epub" | "pdf" | "mobi";
    /** Original file name. */
    file_name: string;
    /** Size in bytes. */
    file_size: number;
    /** When the file was attached (ISO timestamp). */
    date_created: string;
}

/**
 * A book with everything the book page shows.
 */
export interface BookDetail {
    /** Book id. */
    id: number;
    /** Book title. */
    name: string;
    /** Description or synopsis. */
    description: string | null;
    /** Cover image (URL or data URI). */
    image_url: string | null;
    /** ISBN, if recorded. */
    isbn: string | null;
    /** Category id, or null. */
    category_id: number | null;
    /** Language code of the text. */
    language_code: string | null;
    /** Publisher name. */
    publisher: string | null;
    /** Publication date as text. */
    published_date: string | null;
    /** When the book was added (ISO timestamp). */
    date_created: string;
    /** When the book was last changed (ISO timestamp). */
    date_updated: string;
    /** Number of pages. */
    pages: number | null;
    /** Format id (paperback, hardcover, ...), or null. */
    format_id: number | null;
    /** The caller's reading status of the book. */
    reading_status: ReadingStatusEnum | null;
    /** Attached ebook files. */
    files: BookFileMeta[];
    /** Copies of the book. */
    stocks: BookStockDetail[];
    /** Authors of the book. */
    authors: BookAuthor[];
    /** Display name of whoever added this book to the vault, or null if unknown (predates tracking, or that account has since been deleted). */
    created_by: string | null;
}

/**
 * The values of a book edit form; the whole book is replaced by them.
 */
export interface UpdateBookFields {
    /** New title. */
    name: string;
    /** New description. */
    description: string | null;
    /** New cover image (URL or data URI). */
    image_url: string | null;
    /** New ISBN. */
    isbn: string | null;
    /** New category id. */
    category_id: number | null;
    /** New language code. */
    language_code: string | null;
    /** New list of author ids; when omitted, the authors stay as they are. */
    authors?: number[];
    /** New publisher. */
    publisher: string | null;
    /** New publication date. */
    published_date: string | null;
    /** New number of pages. */
    pages: number | null;
    /** New format id. */
    format_id: number | null;
}

/** Metadata resolved from an ISBN lookup, shaped for BookRepository's find-or-create helpers. */
export interface IsbnBookInput {
    /** Title of the book. */
    name: string;
    /** Description or synopsis. */
    description?: string;
    /** Cover image (URL or data URI). */
    imageUrl: string | null;
    /** The ISBN that was looked up. */
    isbnCode: string;
    /** Id of the category the lookup was mapped to. */
    categoryId: number | null;
    /** Publisher name. */
    publisher: string | null;
    /** Publication date formatted as `YYYY-MM-DD`. */
    formattedPublishedDate: string | null;
    /** Language code. */
    languageCode: string | null;
    /** Number of pages. */
    pages: number | null;
}

/** Row shape ImportEnrichmentService reads before deciding what's still missing to fill in. */
export interface BookEnrichmentRow {
    /** Book id. */
    id: number;
    /** Book title. */
    name: string;
    /** ISBN used for the lookup. */
    isbn: string | null;
    /** Current description; empty means it can be filled. */
    description: string | null;
    /** Current cover; empty means it can be filled. */
    image_url: string | null;
    /** Current publisher; empty means it can be filled. */
    publisher: string | null;
    /** Current publication date; empty means it can be filled. */
    published_date: Date | string | null;
    /** Current language; empty means it can be filled. */
    language_code: string | null;
    /** Current number of pages; empty means it can be filled. */
    pages: number | null;
    /** Current category; null means it can be filled. */
    category_id: number | null;
}

/**
 * An ebook file with its bytes, ready to be sent to the browser.
 */
export interface BookFileForDownload {
    /** The file content. */
    file_data: Buffer;
    /** Original file name, used for the download. */
    file_name: string;
    /** Ebook format, which decides the content type. */
    file_type: "epub" | "pdf" | "mobi";
}
