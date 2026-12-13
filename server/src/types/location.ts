/**
 * A place where books are kept.
 */
export interface Location {
    /** Location id. */
    id: number;
    /** Location name. */
    name: string;
    /** Optional description. */
    description: string | null;
    /** True for the location preselected when adding books. */
    default: boolean;
    /** COUNT(*) subquery result - pg serializes bigint as a string, not a number. */
    total_books: string;
}

/**
 * A book copy stored at a location.
 */
export interface LocationBook {
    /** Id of the copy (book stock). */
    id: number;
    /** Book title. */
    name: string;
    /** Id of the book. */
    book_id: number;
    /** Stock code of the copy. */
    code: string;
    /** Status of the copy (available, booked, ...). */
    status: number;
    /** Cover image (URL or data URI). */
    image_url: string | null;
}
