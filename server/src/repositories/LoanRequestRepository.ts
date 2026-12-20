/** Data access for `loan_requests`: vault members asking to borrow a book. */
import {Pool, PoolClient} from "pg";
import {VaultUserStatus} from "@vaultisse/types/vault/IVaultUser";
import {LoanRequestStatus, MyLoanRequest, PendingLoanRequest} from "../types/loan";

/**
 * Keeps only the requests whose author is still a member allowed to borrow in the book's vault.
 * Expects the aliases `lr` and `b`, and `$2` to be the accepted membership status.
 */
const ELIGIBLE_REQUESTER = `EXISTS (SELECT 1
                                     FROM vault_users vu
                                     JOIN vault_roles vr ON vr.code = vu.role
                                    WHERE vu.vault_id = b.vault_id AND vu.user_id = lr.user_id
                                      AND vu.status = $2 AND vr.can_borrow)`;

/** Data access for loan requests. See LoanRequestService for the rules built on top of this. */
export class LoanRequestRepository {
    /**
     * @param db Pool for a standalone call, or a transaction's checked-out client.
     */
    public constructor(private readonly db: Pool | PoolClient) {
    }

    /**
     * Locks a book's row until the transaction ends, so requests for it are checked one at a time.
     * @param bookId Book id.
     * @param vaultId Vault id.
     * @returns Whether the book exists in the vault.
     */
    public async lockBook(bookId: number, vaultId: number): Promise<boolean> {
        const result = await this.db.query("SELECT 1 FROM books WHERE id = $1 AND vault_id = $2 FOR UPDATE", [bookId, vaultId]);
        return (result.rowCount ?? 0) > 0;
    }

    /**
     * Counts what decides whether one more request for a book can be taken.
     * @param bookId Book id.
     * @param vaultId Vault id.
     * @param userId The member asking.
     * @returns Available copies, pending requests, and whether the member already asked for or holds the book.
     */
    public async findAvailability(bookId: number, vaultId: number, userId: number): Promise<{available: number; pending: number; requested: boolean; holding: boolean}> {
        const result = await this.db.query(
            `SELECT (SELECT COUNT(*)::int FROM book_stocks WHERE book_id = b.id AND status = 0) AS "available",
                    (SELECT COUNT(*)::int FROM loan_requests lr WHERE lr.book_id = b.id AND lr.status = 0 AND ${ELIGIBLE_REQUESTER}) AS "pending",
                    EXISTS (SELECT 1 FROM loan_requests WHERE book_id = b.id AND user_id = $3 AND status = 0) AS "requested",
                    EXISTS (SELECT 1 FROM book_stocks WHERE book_id = b.id AND member_user_id = $3 AND status = 2) AS "holding"
               FROM books b
              WHERE b.id = $1 AND b.vault_id = $4`,
            [bookId, VaultUserStatus.ACCEPTED, userId, vaultId]
        );
        return result.rows[0];
    }

    /**
     * Whether someone other than the member asking could approve their request.
     * @param vaultId Vault id.
     * @param userId The member asking.
     * @returns True when another accepted, enabled member can lend in the vault.
     */
    public async hasOtherLender(vaultId: number, userId: number): Promise<boolean> {
        const result = await this.db.query(
            `SELECT 1
               FROM vault_users vu
               JOIN users u ON u.id = vu.user_id
               JOIN vault_roles vr ON vr.code = vu.role
              WHERE vu.vault_id = $1 AND vu.status = $2 AND vr.can_edit_catalog AND u.id <> $3 AND u.disabled = FALSE
              LIMIT 1`,
            [vaultId, VaultUserStatus.ACCEPTED, userId]
        );
        return (result.rowCount ?? 0) > 0;
    }

    /**
     * Stores a new pending request.
     * @param bookId Book id.
     * @param userId The member asking.
     * @param note Their message, or null.
     * @returns The new request's id.
     */
    public async insert(bookId: number, userId: number, note: string | null): Promise<number> {
        const result = await this.db.query(
            "INSERT INTO loan_requests (book_id, user_id, note) VALUES ($1, $2, $3) RETURNING id",
            [bookId, userId, note]
        );
        return result.rows[0].id;
    }

    /**
     * Lists a member's own pending requests.
     * @param vaultId Vault id.
     * @param userId The member's user id.
     * @returns Newest first.
     */
    public async listForMember(vaultId: number, userId: number): Promise<MyLoanRequest[]> {
        const result = await this.db.query(
            `SELECT lr.id         AS "id",
                    lr.note       AS "note",
                    lr.created_at AS "createdAt",
                    b.id          AS "bookId",
                    b.name        AS "bookName",
                    b.image_url   AS "imageUrl"
               FROM loan_requests lr
                    JOIN books b ON b.id = lr.book_id
              WHERE b.vault_id = $1 AND lr.user_id = $2 AND lr.status = 0
              ORDER BY lr.created_at DESC, lr.id DESC`,
            [vaultId, userId]
        );
        return result.rows;
    }

    /**
     * Lists every pending request in a vault.
     * @param vaultId Vault id.
     * @returns Oldest first, so whoever asked first is on top.
     */
    public async listPending(vaultId: number): Promise<PendingLoanRequest[]> {
        const result = await this.db.query(
            `SELECT lr.id         AS "id",
                    lr.note       AS "note",
                    lr.created_at AS "createdAt",
                    b.id          AS "bookId",
                    b.name        AS "bookName",
                    b.image_url   AS "imageUrl",
                    u.name        AS "requesterName",
                    (SELECT COUNT(*)::int FROM book_stocks WHERE book_id = b.id AND status = 0) AS "availableCopies"
               FROM loan_requests lr
                    JOIN books b ON b.id = lr.book_id
                    JOIN users u ON u.id = lr.user_id
              WHERE b.vault_id = $1 AND lr.status = 0 AND ${ELIGIBLE_REQUESTER}
              ORDER BY lr.created_at, lr.id`,
            [vaultId, VaultUserStatus.ACCEPTED]
        );
        return result.rows;
    }

    /**
     * Closes a member's own pending request as cancelled.
     * @param id Request id.
     * @param vaultId Vault id.
     * @param userId The member's user id.
     * @returns Whether there was such a pending request.
     */
    public async cancel(id: number, vaultId: number, userId: number): Promise<boolean> {
        const result = await this.db.query(
            `UPDATE loan_requests lr SET status = $4, decided_at = NOW(), decided_by = $3
               FROM books b
              WHERE b.id = lr.book_id AND lr.id = $1 AND b.vault_id = $2 AND lr.user_id = $3 AND lr.status = 0`,
            [id, vaultId, userId, LoanRequestStatus.CANCELLED]
        );
        return (result.rowCount ?? 0) > 0;
    }

    /**
     * Finds a pending request and locks it until the transaction ends, so it can only be decided once.
     * @param id Request id.
     * @param vaultId Vault id.
     * @returns The book and requester, or null.
     */
    public async lockPending(id: number, vaultId: number): Promise<{bookId: number; userId: number} | null> {
        const result = await this.db.query(
            `SELECT lr.book_id AS "bookId", lr.user_id AS "userId"
               FROM loan_requests lr
                    JOIN books b ON b.id = lr.book_id
              WHERE lr.id = $1 AND b.vault_id = $2 AND lr.status = 0
                FOR UPDATE OF lr`,
            [id, vaultId]
        );
        return result.rows[0] ?? null;
    }

    /**
     * Records the decision on a request.
     * @param id Request id.
     * @param status Approved or declined.
     * @param decidedBy User who decided.
     */
    public async decide(id: number, status: LoanRequestStatus, decidedBy: number): Promise<void> {
        await this.db.query(
            "UPDATE loan_requests SET status = $2, decided_at = NOW(), decided_by = $3 WHERE id = $1",
            [id, status, decidedBy]
        );
    }

    /**
     * Marks a member's pending request for a book as approved, for a copy lent to them by hand.
     * @param bookId Book id.
     * @param userId The borrower.
     */
    public async approvePendingFor(bookId: number, userId: number): Promise<void> {
        await this.db.query(
            "UPDATE loan_requests SET status = $3, decided_at = NOW() WHERE book_id = $1 AND user_id = $2 AND status = 0",
            [bookId, userId, LoanRequestStatus.APPROVED]
        );
    }

    /**
     * Lends an available copy of a book to a member, skipping copies another transaction is taking.
     * @param bookId Book id.
     * @param userId The borrower.
     * @returns The lent copy's stock code, or null when none is available.
     */
    public async lendAvailableCopy(bookId: number, userId: number): Promise<string | null> {
        const result = await this.db.query(
            `UPDATE book_stocks SET status = 2, member_user_id = $2, loaned_at = NOW()
              WHERE id = (SELECT id FROM book_stocks WHERE book_id = $1 AND status = 0 ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED)
          RETURNING code`,
            [bookId, userId]
        );
        return result.rows[0]?.code ?? null;
    }
}
