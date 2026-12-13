/**
 * Normalized shape every origin-specific parser (see `GoodreadsCsvParser.ts`)
 * reduces its source file down to, before `ImportRoute.ts` touches the
 * database. Keeping this shared and origin-agnostic is what lets the route
 * stay the same as more origins are added - only a new parser is needed.
 */
import {ReadingStatusEnum} from "@vaultisse/types/book/IReadingStatus";

/**
 * One book read from an import file, normalised by a parser so the importer does not care which
 * service the file came from.
 */
export interface IImportedBook {
    /** Row's 1-based position in the source file, for error reporting. */
    row: number;
    /** Title of the book. */
    name: string;
    /** ISBN-13 (or ISBN-10) when the file has one; used to detect duplicates and look up missing data. */
    isbn: string | null;
    /** Author names in reading order; empty when the file lists none. */
    authors: string[];
    /** Publisher name, if present. */
    publisher: string | null;
    /** `YYYY-MM-DD`, matching `books.published_date` - only the year is usually known, so `YYYY-01-01`. */
    publishedDate: string | null;
    /** Number of pages, if present. */
    pages: number | null;
    /** Matched case-insensitively against `formats.name`; `null` if there's no reasonable match. */
    formatName: string | null;
    /** Find-or-created per user, same as `books.category_id`. Optional - origins that have no notion of a genre/category (e.g. Goodreads) just omit it. */
    categoryName?: string | null;
    /** Description or synopsis, if the file has one. */
    description?: string | null;
    /** A bare 2-letter code, matching `languages.code` - anything else is dropped by the parser rather than passed through. */
    languageCode?: string | null;
    /**
     * A `data:image/png|jpeg;base64,...` URI or a URL from an allowed host -
     * validated by `ImportRoute.ts` against the same `isAllowedImageUrl()`
     * used everywhere else `books.image_url` is written, not by the parser.
     * `null`/omitted is stored empty; `ImportEnrichment` fills a cover (and
     * other empty catalog fields) after the HTTP response so nginx does not
     * time out on a large Goodreads file.
     */
    imageUrl?: string | null;
    /** The user's personal reading progress for this book (Goodreads' "Exclusive Shelf"), or null/omitted if untracked. */
    readingStatus?: ReadingStatusEnum | null;
    /**
     * Names of physical locations the book should get one "available" stock
     * at each - find-or-created per user, same as `categoryName`. One entry
     * per copy the origin implies the user owns (Goodreads' custom shelves,
     * e.g. "office", once its one `readingStatus` shelf is excluded).
     * Omitted/empty for an origin with no notion of physical placement.
     */
    locations?: string[];
}
