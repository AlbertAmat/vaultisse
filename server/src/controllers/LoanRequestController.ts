import {Pool} from "pg";
import {Request, Response} from "express";
import {appService} from "../AppService";
import {LoanRequestService} from "../services/LoanRequestService";
import {DomainError} from "../errors/DomainError";

/** Thin HTTP<->service glue for loan requests. Constructed once per process (see LoansRoute.ts) and reused across requests. */
export class LoanRequestController {
    /**
     * @param pool Database connection pool, forwarded to a fresh LoanRequestService on every call.
     */
    public constructor(private readonly pool: Pool) {
    }

    /**
     * POST /loans/requests - asks to borrow a book.
     * @param req Express request.
     * @param res Express response.
     */
    public async create(req: Request, res: Response): Promise<void> {
        await this.handle(res, async (service) => {
            const id = await service.create(appService.getSessionVault(req), appService.getSessionUser(req), req.body?.bookId, req.body?.note);
            res.status(201).json({id});
        });
    }

    /**
     * GET /loans/requests/mine - the caller's pending requests.
     * @param req Express request.
     * @param res Express response.
     */
    public async mine(req: Request, res: Response): Promise<void> {
        await this.handle(res, async (service) => {
            const requests = await service.listMine(appService.getSessionVault(req), appService.getSessionUser(req));
            res.status(200).json({requests});
        });
    }

    /**
     * GET /loans/requests - every pending request in the vault.
     * @param req Express request.
     * @param res Express response.
     */
    public async pending(req: Request, res: Response): Promise<void> {
        await this.handle(res, async (service) => {
            const requests = await service.listPending(appService.getSessionVault(req));
            res.status(200).json({requests});
        });
    }

    /**
     * DELETE /loans/requests/:id - withdraws the caller's request.
     * @param req Express request.
     * @param res Express response.
     */
    public async cancel(req: Request, res: Response): Promise<void> {
        await this.handle(res, async (service) => {
            await service.cancel(this.requestId(req), appService.getSessionVault(req), appService.getSessionUser(req));
            res.status(200).json({});
        });
    }

    /**
     * POST /loans/requests/:id/approve - lends a copy to the requester.
     * @param req Express request.
     * @param res Express response.
     */
    public async approve(req: Request, res: Response): Promise<void> {
        await this.handle(res, async (service) => {
            await service.approve(this.requestId(req), appService.getSessionVault(req), appService.getSessionUser(req));
            res.status(200).json({});
        });
    }

    /**
     * POST /loans/requests/:id/decline - turns the request down.
     * @param req Express request.
     * @param res Express response.
     */
    public async decline(req: Request, res: Response): Promise<void> {
        await this.handle(res, async (service) => {
            await service.decline(this.requestId(req), appService.getSessionVault(req), appService.getSessionUser(req));
            res.status(200).json({});
        });
    }

    /**
     * @param req Express request.
     * @returns The `:id` route param, or 0 (which matches no request) when it isn't a positive integer.
     */
    private requestId(req: Request): number {
        const id = Number(req.params.id);
        return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : 0;
    }

    /**
     * Runs one action, mapping DomainError to its status and anything else to 500.
     * @param res Express response.
     * @param action Work that writes the success response.
     */
    private async handle(res: Response, action: (service: LoanRequestService) => Promise<void>): Promise<void> {
        try {
            await action(new LoanRequestService(this.pool));
        } catch (err) {
            if (err instanceof DomainError) {
                res.status(err.httpStatus).send(err.message);
                return;
            }
            console.error('Error executing query', err);
            res.status(500).send('Internal Server Error');
        }
    }
}
