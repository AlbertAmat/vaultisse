/**
 * =============================================================================
 * LoansRoute
 * =============================================================================
 * Mounted at `/api/rest/loans`. Read-only, paginated/filterable listing of
 * books currently on loan (a `book_stocks` row with `status = 2`), for the
 * Loans management view, plus an unpaginated `loan_history` export backing
 * that view's Excel report. Returning a book is handled by the existing
 * `POST /book/return` (see BooksRoute.ts) - this route only lists. See
 * LoanController/LoanService/LoanRepository for the actual request
 * handling, business rules, and SQL respectively.
 *
 * Also mounts the requests to borrow a book (`/loans/requests`): members ask,
 * whoever can lend approves or declines. See LoanRequestController/Service/Repository.
 */
import {Router} from 'express';
import rateLimit from "express-rate-limit";
import {appService} from "../AppService";
import {requireAuth} from "../middlewares/AuthMiddleware";
import {requireVaultPermission} from "../middlewares/VaultPermissionMiddleware";
import {LoanController} from "../controllers/LoanController";
import {lazy} from "./lazySingleton";
import {LoanRequestController} from "../controllers/LoanRequestController";
import {rateLimited} from "../middlewares/RateLimitHandler";

const router = Router();
const getLoanController = lazy(() => new LoanController(appService.getDatabasePool()));

/**
 * GET /loans
 * -----------
 * Paginated/filterable listing of books currently on loan.
 *
 * Auth: required. Query: `?page=0&group_id=2&date_from=2026-01-01&date_to=2026-01-31`
 * (all optional; `page` is 0-indexed, 50 rows per page).
 *
 * Example response (200):
 *  { "total": 3, "limit": 50, "loans": [{ "stockId": 10, "stockCode": "abc123", "loanedAt": "2026-01-05T10:00:00.000Z",
 *    "bookId": 3, "bookName": "The Hobbit", "imageUrl": null, "customerId": 7, "customerName": "Jane Doe",
 *    "groupId": 2, "groupName": "Class 4B" }] }
 */
/**
 * GET /loans/mine
 * ---------------
 * Copies currently on loan to the caller (as a vault member, not as a customer).
 *
 * Auth: required, `canBorrow`.
 * Example response (200): { "loans": [{ "stockId": 10, "stockCode": "abc123", "loanedAt": "2026-01-05T10:00:00.000Z",
 *    "bookId": 3, "bookName": "The Hobbit", "imageUrl": null }] }
 */
router.get('/mine', requireAuth, requireVaultPermission("canBorrow"), (req, res) => getLoanController().mine(req, res));

/**
 * GET /loans/mine/history
 * -----------------------
 * The caller's whole loan history, returned and still open, most recent first.
 *
 * Auth: required, `canBorrow`.
 * Example response (200): { "rows": [{ "bookId": 3, "bookName": "The Hobbit", "stockCode": "abc123",
 *    "loanedAt": "2026-01-05T10:00:00.000Z", "returnedAt": null }] }
 */
router.get('/mine/history', requireAuth, requireVaultPermission("canBorrow"), (req, res) => getLoanController().mineHistory(req, res));

router.get('', requireAuth, requireVaultPermission("canEditCatalog"), (req, res) => getLoanController().list(req, res));

/**
 * GET /loans/available
 * ----------------------
 * Copies that can be lent right now, matched by stock code, title or ISBN (20 at most, exact code first).
 *
 * Auth: required. Query: `?query=hobbit`
 *
 * Example response (200): { "stocks": [{ "code": "abc123", "bookName": "The Hobbit", "imageUrl": null, "locationName": "Shelf" }] }
 */
router.get('/available', requireAuth, requireVaultPermission("canEditCatalog"), (req, res) => getLoanController().available(req, res));

/**
 * GET /loans/report
 * -------------------
 * Unpaginated `loan_history` export for a date range, for the Loans view's Excel report.
 *
 * Auth: required. Query: `?date_from=2026-01-01&date_to=2026-01-31&group_id=2&customer_id=7`
 * (`date_from`/`date_to` required, `group_id`/`customer_id` optional).
 *
 * Example response (200):
 *  { "rows": [{ "bookName": "The Hobbit", "stockCode": "abc123", "customerName": "Jane Doe", "groupName": "Class 4B",
 *    "loanedAt": "2026-01-05T10:00:00.000Z", "returnedAt": "2026-01-12T14:00:00.000Z" }] }
 * Responses: 400 "date_from and date_to are required" | 200 the report rows.
 */
router.get('/report', requireAuth, requireVaultPermission("canEditCatalog"), (req, res) => getLoanController().report(req, res));

const getLoanRequestController = lazy(() => new LoanRequestController(appService.getDatabasePool()));

// Each request emails the lenders, so asking and cancelling in a loop is capped.
const requestLimiter = rateLimit({windowMs: 15 * 60 * 1000, max: 20, handler: rateLimited("loan-request")});

/**
 * POST /loans/requests
 * ----------------------
 * Asks to borrow a book, and emails the members who can accept.
 *
 * Auth: required, `canBorrow`. Body: `{ "bookId": 3, "note": "For Sunday?" }` (`note` optional, 500 characters at most).
 * Responses: 201 `{ "id": 1 }` | 400 loans off or bad input | 404 unknown book | 409 already requested, held, or no copy free.
 */
router.post('/requests', requireAuth, requireVaultPermission("canBorrow"), requestLimiter, (req, res) => getLoanRequestController().create(req, res));

/**
 * GET /loans/requests/mine
 * --------------------------
 * The caller's pending requests. Auth: required, `canBorrow`.
 * Example response (200): { "requests": [{ "id": 1, "note": null, "createdAt": "2026-01-05T10:00:00.000Z",
 *    "bookId": 3, "bookName": "The Hobbit", "imageUrl": null }] }
 */
router.get('/requests/mine', requireAuth, requireVaultPermission("canBorrow"), (req, res) => getLoanRequestController().mine(req, res));

/**
 * GET /loans/requests
 * ---------------------
 * Every pending request in the vault, oldest first. Auth: required, `canEditCatalog`.
 * Rows are those of `/requests/mine` plus `requesterName` and `availableCopies`.
 */
router.get('/requests', requireAuth, requireVaultPermission("canEditCatalog"), (req, res) => getLoanRequestController().pending(req, res));

/** DELETE /loans/requests/:id - withdraws the caller's own pending request. Auth: required, `canBorrow`. */
router.delete('/requests/:id', requireAuth, requireVaultPermission("canBorrow"), (req, res) => getLoanRequestController().cancel(req, res));

/** POST /loans/requests/:id/approve - lends an available copy to the requester. Auth: required, `canEditCatalog`. */
router.post('/requests/:id/approve', requireAuth, requireVaultPermission("canEditCatalog"), (req, res) => getLoanRequestController().approve(req, res));

/** POST /loans/requests/:id/decline - turns the request down. Auth: required, `canEditCatalog`. */
router.post('/requests/:id/decline', requireAuth, requireVaultPermission("canEditCatalog"), (req, res) => getLoanRequestController().decline(req, res));

export default router;
