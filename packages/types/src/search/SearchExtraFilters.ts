/**
 * Single-value search filters, each sent as its own query param of
 * `GET /book/search`. An omitted or null field doesn't narrow the results.
 *
 * @example
 * // book/search?author=3&year_from=1990
 * const extra: SearchExtraFilters = {authorId: 3, yearFrom: 1990};
 */
export interface SearchExtraFilters {
    /** `author` - books by this author. */
    authorId?: number | null;
    /** `language` - two-letter language code. */
    languageCode?: string | null;
    /** `format` - format id. */
    formatId?: number | null;
    /** `location` - books with at least one stock at this location. */
    locationId?: number | null;
    /** `year_from` - published in this year or later. */
    yearFrom?: number | null;
    /** `year_to` - published in this year or earlier. */
    yearTo?: number | null;
}
