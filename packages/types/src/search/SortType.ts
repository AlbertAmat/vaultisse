/**
 * Sort order sent as the `sort` query param to `GET /book/search`.
 *
 * @example
 * // book/search?sort=DATE_NEWEST
 * SearchService.search({ sort: SortType.DATE_NEWEST });
 */
export enum SortType {
    /** Book name, A-Z (default). */
    NAME_ASC = "NAME_ASC",
    /** Book name, Z-A. */
    NAME_DESC = "NAME_DESC",
    /** Most recently added first. */
    DATE_NEWEST = "DATE_NEWEST",
    /** Least recently added first. */
    DATE_OLDEST = "DATE_OLDEST",
    AUTHOR_LAST_NAME_ASC = "AUTHOR_LAST_NAME_ASC",
    AUTHOR_LAST_NAME_DESC = "AUTHOR_LAST_NAME_DESC",
    PUBLISHED_NEWEST = "PUBLISHED_NEWEST",
    PUBLISHED_OLDEST = "PUBLISHED_OLDEST",
    PUBLISHER_ASC = "PUBLISHER_ASC",
    PUBLISHER_DESC = "PUBLISHER_DESC",
    PAGES_ASC = "PAGES_ASC",
    PAGES_DESC = "PAGES_DESC",
    CATEGORY_ASC = "CATEGORY_ASC",
    CATEGORY_DESC = "CATEGORY_DESC"
}
