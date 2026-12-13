/**
 * A row the importer could not or did not import, reported to the user.
 */
export interface ImportError {
    /** 1-based position of the row in the file. */
    row: number;
    /** Title of the book in that row, when it could be read. */
    title?: string;
    /** Why the row was not imported. */
    reason: string;
}

/**
 * The totals of an import, plus the details of the rows that did not make it.
 */
export interface ImportResult {
    /** Books created. */
    imported: number;
    /** Rows left out on purpose (duplicates). */
    skipped: number;
    /** Rows that failed with an error. */
    failed: number;
    /** Details of the skipped and failed rows. */
    errors: ImportError[];
}
