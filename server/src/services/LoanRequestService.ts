import {Pool} from "pg";
import {LoanRequestRepository} from "../repositories/LoanRequestRepository";
import {LoanHistoryRepository} from "../repositories/LoanHistoryRepository";
import {VaultRepository} from "../repositories/VaultRepository";
import {withTransaction} from "../repositories/withTransaction";
import {LoanRequestStatus, MyLoanRequest, PendingLoanRequest} from "../types/loan";
import {ConflictError, NotFoundError, ValidationError} from "../errors/DomainError";
import {NotificationService} from "./NotificationService";

/** Business rules for requests to borrow a book. Calls LoanRequestRepository; throws DomainError subclasses for expected failures. */
export class LoanRequestService {
    /** Longest note a request can carry (the `loan_requests.note` column). */
    public static readonly MAX_NOTE = 500;

    /**
     * @param pool Database connection pool.
     */
    public constructor(private readonly pool: Pool) {
    }

    /**
     * Requests to borrow a book and emails the members who can accept it.
     * @param vaultId Vault id.
     * @param userId The member asking.
     * @param bookId Book id.
     * @param note Optional message for whoever decides.
     * @returns The new request's id.
     */
    public async create(vaultId: number, userId: number, bookId: unknown, note: unknown): Promise<number> {
        if (!Number.isInteger(bookId)) {
            throw new ValidationError("bookId is required");
        }
        if (note !== undefined && note !== null && typeof note !== "string") {
            throw new ValidationError("note must be text");
        }
        const message = (note ?? "").toString().trim() || null;
        if (message && message.length > LoanRequestService.MAX_NOTE) {
            throw new ValidationError(`note can't be longer than ${LoanRequestService.MAX_NOTE} characters`);
        }
        await this.requireLoansEnabled(vaultId);

        const id = await withTransaction(this.pool, async (client) => {
            const repo = new LoanRequestRepository(client);
            if (!(await repo.lockBook(bookId as number, vaultId))) {
                throw new NotFoundError("Book not found");
            }
            if (!(await repo.hasOtherLender(vaultId, userId))) {
                throw new ConflictError("Nobody else in this vault can approve a request");
            }
            const {available, pending, requested, holding} = await repo.findAvailability(bookId as number, vaultId, userId);
            if (requested) {
                throw new ConflictError("You have already requested this book");
            }
            if (holding) {
                throw new ConflictError("You already have this book on loan");
            }
            if (available <= pending) {
                throw new ConflictError("No copy of this book is available to request");
            }
            return repo.insert(bookId as number, userId, message);
        });

        void new NotificationService(this.pool).loanRequested(vaultId, userId, bookId as number, message);
        return id;
    }

    /**
     * Lists the caller's own pending requests.
     * @param vaultId Vault id.
     * @param userId Caller's id.
     * @returns Newest first.
     */
    public async listMine(vaultId: number, userId: number): Promise<MyLoanRequest[]> {
        return new LoanRequestRepository(this.pool).listForMember(vaultId, userId);
    }

    /**
     * Lists the requests waiting for a decision.
     * @param vaultId Vault id.
     * @returns Oldest first.
     */
    public async listPending(vaultId: number): Promise<PendingLoanRequest[]> {
        return new LoanRequestRepository(this.pool).listPending(vaultId);
    }

    /**
     * Withdraws the caller's own pending request.
     * @param id Request id.
     * @param vaultId Vault id.
     * @param userId Caller's id.
     */
    public async cancel(id: number, vaultId: number, userId: number): Promise<void> {
        if (!(await new LoanRequestRepository(this.pool).cancel(id, vaultId, userId))) {
            throw new NotFoundError("Request not found");
        }
    }

    /**
     * Accepts a request: lends an available copy to the requester and tells them.
     * @param id Request id.
     * @param vaultId Vault id.
     * @param deciderId User accepting it.
     */
    public async approve(id: number, vaultId: number, deciderId: number): Promise<void> {
        await this.requireLoansEnabled(vaultId);
        const request = await withTransaction(this.pool, async (client) => {
            const repo = new LoanRequestRepository(client);
            const found = await repo.lockPending(id, vaultId);
            if (!found || !(await new VaultRepository(client).canBorrow(vaultId, found.userId))) {
                throw new NotFoundError("Request not found");
            }
            const stockCode = await repo.lendAvailableCopy(found.bookId, found.userId);
            if (!stockCode) {
                throw new ConflictError("No copy of this book is available to lend");
            }
            await new LoanHistoryRepository(client).recordMemberLoan(vaultId, stockCode, found.userId);
            await repo.decide(id, LoanRequestStatus.APPROVED, deciderId);
            return found;
        });

        void new NotificationService(this.pool).loanDecided(vaultId, request.userId, request.bookId, true);
    }

    /**
     * Turns a request down and tells the requester.
     * @param id Request id.
     * @param vaultId Vault id.
     * @param deciderId User declining it.
     */
    public async decline(id: number, vaultId: number, deciderId: number): Promise<void> {
        const request = await withTransaction(this.pool, async (client) => {
            const repo = new LoanRequestRepository(client);
            const found = await repo.lockPending(id, vaultId);
            if (!found) {
                throw new NotFoundError("Request not found");
            }
            await repo.decide(id, LoanRequestStatus.DECLINED, deciderId);
            return found;
        });

        void new NotificationService(this.pool).loanDecided(vaultId, request.userId, request.bookId, false);
    }

    /**
     * Refuses the action in a vault that has loans turned off.
     * @param vaultId Vault id.
     */
    private async requireLoansEnabled(vaultId: number): Promise<void> {
        if (!(await new VaultRepository(this.pool).isLoansEnabled(vaultId))) {
            throw new ValidationError("Loans are not enabled in this vault");
        }
    }
}
