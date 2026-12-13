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
 */
import {Router} from 'express';
import {appService} from "../AppService";
import {requireAuth} from "../middlewares/AuthMiddleware";
import {requireVaultPermission} from "../middlewares/VaultPermissionMiddleware";
import {LoanController} from "../controllers/LoanController";
import {lazy} from "./lazySingleton";

/**
 * Express router of the loan endpoints; mounted at `/api/rest/loans` by `Routes.ts`.
 */
const router = Router();
/**
 * Returns the shared {@link LoanController}, creating it on first use (see `lazy`).
 */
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

/**
 * `GET /loans` - Lists the loans of the active vault (open and returned), for the librarian's loans
 * page. Auth: required, `canEditCatalog`.
 */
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

/**
 * The router, registered in `Routes.ts`.
 */
export default router;
