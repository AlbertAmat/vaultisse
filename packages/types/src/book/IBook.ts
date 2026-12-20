import IBookItem from "./IBookItem";
import {IBookStock} from "./IBookStock";
import {IBookFile} from "./IBookFile";

/**
 * Full book detail as returned by `GET /book/:id` - everything `IBookItem`
 * has plus description/publisher metadata and the full list of physical
 * stocks. Used on the book detail view.
 */
export default interface IBook extends IBookItem {
    /** Free-text description, or null if unset. */
    description: string | null;
    /** Publisher name, or null if unset. */
    publisher: string | null;
    /** Publication date (ISO string), or null if unset. */
    published_date: string | null;
    /** Page count, or null if unset. */
    pages: number | null;
    /** All physical stocks (copies) of this book. */
    stocks: IBookStock[];
    /** Format id, or null if unset. */
    format_id: number | null;
    /** Creation timestamp (ISO string). */
    date_created: string;
    /** Last-updated timestamp (ISO string). */
    date_updated: string;
    /** This book's backed-up ebook files, up to one per type (epub/pdf/mobi). */
    files: IBookFile[];
    /** Display name of whoever added this book to the vault, or null if unknown (predates tracking, or that account has since been deleted). */
    created_by: string | null;
    /** How many members are waiting to borrow this book. */
    pending_requests: number;
    /** Id of the logged-in member's own pending request for this book, or null. */
    my_request_id: number | null;
    /** Whether someone other than the logged-in member could approve a request from them. */
    has_other_lender: boolean;
}
