/**
 * A book as a card on the dashboard: just enough to show the cover, title and link.
 */
export interface DashboardBookSummary {
    /** Book id. */
    id: number;
    /** Book title. */
    name: string;
    /** Cover image (URL or data URI). */
    image_url: string | null;
    /** ISBN, if recorded. */
    isbn: string | null;
    /** Number of pages, when the query needs it. */
    pages?: number | null;
    /** When the book was added (ISO timestamp), when the query needs it. */
    date_created?: string;
}

/**
 * The number of books added in one month, a point of the "books in time" chart.
 */
export interface BooksPerMonth {
    /** Month as `YYYY-MM`. */
    month: string;
    /** Books added that month. */
    total_books: number;
}

/**
 * The number of copies in one stock status.
 */
export interface StockStatusCount {
    /** Status code, see BookStockStatusEnum. */
    status: number;
    /** Number of copies with that status. */
    count: number;
}

/** One denormalized row per (top category, sample book) pair - fold with foldCategoryShelves in DashboardService. */
export interface CategoryShelfRow {
    /** Category id. */
    category_id: number;
    /** Category name. */
    category_name: string;
    /** Number of books in the category. */
    count: number;
    /** Id of one sample book of the category, or null when the category has no book. */
    book_id: number | null;
    /** Title of that sample book. */
    book_name: string | null;
    /** Cover of that sample book. */
    image_url: string | null;
}

/**
 * A category with its book count and a few sample covers, shown as a shelf on the dashboard.
 */
export interface CategoryShelf {
    /** Category id. */
    id: number;
    /** Category name. */
    name: string;
    /** Number of books in the category. */
    count: number;
    /** Sample books of the category. */
    books: {id: number; name: string; image_url: string | null}[];
}

/**
 * A copy currently on loan, shown on the dashboard.
 */
export interface CurrentLoan {
    /** Id of the book. */
    bookId: number;
    /** Title of the book. */
    bookName: string;
    /** Cover image (URL or data URI). */
    imageUrl: string | null;
    /** Customer holding the copy, or null when a vault member does. */
    customerId: number | null;
    /** Vault member holding the copy, or null when a customer does. */
    memberUserId: number | null;
    /** Name of the customer or member. */
    customerName: string;
}

/**
 * All the figures of the dashboard page, computed in one request.
 */
export interface DashboardData {
    /** The most recently added books. */
    lastBooks: DashboardBookSummary[];
    /** Number of books in the vault. */
    totalBooks: number;
    /** Books added this calendar month. */
    totalThisMonth: number;
    /** Books added in the previous calendar month. */
    totalLastMonth: number;
    /** Number of categories. */
    totalCategories: number;
    /** Number of customers. */
    totalCustomers: number;
    /** Books added per month, for the chart. */
    booksInTime: BooksPerMonth[];
    /** Number of copies per status. */
    stockStatus: StockStatusCount[];
    /** Number of copies currently booked (on loan). */
    totalBookedBooks: number;
    /** Number of locations. */
    totalLocations: number;
    /** Number of authors. */
    totalAuthors: number;
    /** Top categories with sample covers. */
    categoryShelves: CategoryShelf[];
    /** Copies currently on loan, with who holds them. */
    currentlyOnLoan: CurrentLoan[];
    /** The user's "want to read" books. */
    wantToRead: DashboardBookSummary[];
    /** The user's "currently reading" books. */
    currentlyReading: DashboardBookSummary[];
    /** How many books the user has marked as read. */
    totalRead: number;
}
