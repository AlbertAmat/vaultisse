/**
 * A group customers can be sorted into (for example a class or a department).
 */
export interface CustomerGroup {
    /** Group id. */
    id: number;
    /** Group name. */
    name: string;
    /** Optional description. */
    description: string | null;
}

/**
 * A group with the number of customers it holds.
 */
export interface CustomerGroupWithCount extends CustomerGroup {
    /** COUNT(c.id)::int in SQL - a genuine number, not bigint-as-string. */
    total_customers: number;
}

/**
 * A customer (borrower) of the vault.
 */
export interface Customer {
    /** Customer id. */
    id: number;
    /** Customer name. */
    name: string;
    /** Group the customer belongs to, or null for none. */
    group_id: number | null;
    /** Name of that group. */
    group_name: string | null;
}

/**
 * A customer with the number of books currently on loan to them.
 */
export interface CustomerWithLoanCount extends Customer {
    /** Plain COUNT(*) subquery - pg serializes bigint as a string, not a number. */
    total_books: string;
}

/**
 * A book copy currently on loan to a customer.
 */
export interface CustomerLoanedBook {
    /** Book id. */
    id: number;
    /** Book title. */
    name: string;
    /** Cover image (URL or data URI). */
    image_url: string | null;
    /** ISBN, if recorded. */
    isbn: string | null;
    /** Stock code of the loaned copy. */
    code: string;
}
