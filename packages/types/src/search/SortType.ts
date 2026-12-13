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
    /** Author last name, A to Z. */
    AUTHOR_LAST_NAME_ASC = "AUTHOR_LAST_NAME_ASC",
    /** Author last name, Z to A. */
    AUTHOR_LAST_NAME_DESC = "AUTHOR_LAST_NAME_DESC",
    /** Most recently published first. */
    PUBLISHED_NEWEST = "PUBLISHED_NEWEST",
    /** Least recently published first. */
    PUBLISHED_OLDEST = "PUBLISHED_OLDEST",
    /** Publisher name, A to Z. */
    PUBLISHER_ASC = "PUBLISHER_ASC",
    /** Publisher name, Z to A. */
    PUBLISHER_DESC = "PUBLISHER_DESC",
    /** Fewest pages first. */
    PAGES_ASC = "PAGES_ASC",
    /** Most pages first. */
    PAGES_DESC = "PAGES_DESC",
    /** Category name, A to Z. */
    CATEGORY_ASC = "CATEGORY_ASC",
    /** Category name, Z to A. */
    CATEGORY_DESC = "CATEGORY_DESC"
}
