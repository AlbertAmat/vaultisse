/**
 * A copy that is on loan, with the borrower, as listed on the loans page.
 */
export interface Loan {
    /** Id of the loaned copy. */
    stockId: number;
    /** Code of the copy. */
    stockCode: string;
    /** When the copy was lent (ISO timestamp). */
    loanedAt: string | null;
    /** Id of the book. */
    bookId: number;
    /** Title of the book. */
    bookName: string;
    /** Cover image (URL or data URI). */
    imageUrl: string | null;
    /** Set when loaned to a customer; null when loaned to a vault member. */
    customerId: number | null;
    /** Set when loaned to a vault member; null when loaned to a customer. */
    memberUserId: number | null;
    /** The customer's or member's name. */
    customerName: string;
    /** Group of the customer, if any. */
    groupId: number | null;
    /** Name of that group. */
    groupName: string | null;
}

/** A copy currently on loan to the calling vault member. */
export interface MyLoan {
    /** Id of the loaned copy. */
    stockId: number;
    /** Code of the copy. */
    stockCode: string;
    /** When the copy was lent (ISO timestamp). */
    loanedAt: string | null;
    /** Id of the book. */
    bookId: number;
    /** Title of the book. */
    bookName: string;
    /** Cover image (URL or data URI). */
    imageUrl: string | null;
}

/** One past or present loan to the calling vault member, from `loan_history`. */
export interface MyLoanHistoryRow {
    /** Id of the book, or null if it was deleted since. */
    bookId: number | null;
    /** Title of the book. */
    bookName: string;
    /** Code of the copy. */
    stockCode: string;
    /** When the copy was lent (ISO timestamp). */
    loanedAt: string;
    /** When it came back, or null while still on loan. */
    returnedAt: string | null;
}

/**
 * One loan, past or present, in the loan report.
 */
export interface LoanHistoryRow {
    /** Title of the book. */
    bookName: string;
    /** Code of the copy. */
    stockCode: string;
    /** Name of the customer or member. */
    customerName: string;
    /** Name of the customer's group, if any. */
    groupName: string | null;
    /** When the copy was lent (ISO timestamp). */
    loanedAt: string;
    /** When it came back, or null while still on loan. */
    returnedAt: string | null;
}

/** A copy that can be lent right now. */
export interface AvailableStock {
    /** Code of the copy. */
    code: string;
    /** Title of the book. */
    bookName: string;
    /** Cover image (URL or data URI). */
    imageUrl: string | null;
    /** Name of the location where the copy is kept. */
    locationName: string | null;
}

/**
 * Filters of the loans list.
 */
export interface LoanListFilter {
    /** Only loans of customers in this group. */
    groupId?: number | null;
    /** Only loans from this date on (`YYYY-MM-DD`). */
    dateFrom?: string | null;
    /** Only loans up to this date (`YYYY-MM-DD`). */
    dateTo?: string | null;
    /** Page number, starting at 1. */
    page?: number;
}

/**
 * Filters of the loan report; the dates are required.
 */
export interface LoanReportFilter {
    /** First day of the report (`YYYY-MM-DD`). */
    dateFrom: string;
    /** Last day of the report (`YYYY-MM-DD`). */
    dateTo: string;
    /** Only loans of customers in this group. */
    groupId?: number | null;
    /** Only loans of this customer. */
    customerId?: number | null;
    /** Only loans of this vault member. */
    memberUserId?: number | null;
}
