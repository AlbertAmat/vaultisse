/**
 * Minimal book identity fields shared by every book-related DTO
 * (search results, add-metadata lookups, etc).
 *
 * @example
 * const b: IBookBase = { id: 12, name: "The Hobbit", image_url: null, isbn: "9780261102217" };
 */
export interface IBookBase {
    /** Book id. */
    id: number;
    /** Book title. */
    name: string;
    /** Cover image (URL or data URI). */
    image_url: string | null;
    /** ISBN, if recorded. */
    isbn: string | null;
}