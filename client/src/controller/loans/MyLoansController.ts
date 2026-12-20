/**
 * Backs the "My loans" view for vault members who borrow books: the copies
 * currently on loan to them, their pending requests and their whole loan history.
 */
import {BaseController} from "@/controller/BaseController";
import {IMyLoan, IMyLoanHistoryRow, IMyLoanRequest, IMyLoansData} from "@vaultisse/types/loans/IMyLoan";
import {api} from "@/plugins/api";
import {i18n} from "@/plugins/i18n/i18n";
import {AppLabels} from "@/plugins/i18n/AppLabels";

export default class MyLoansController extends BaseController<IMyLoansData> {

    /** Copies currently on loan to the caller. */
    private m_loans: IMyLoan[] = [];

    /** The caller's whole loan history. */
    private m_history: IMyLoanHistoryRow[] = [];

    /** The caller's requests still waiting for a decision. */
    private m_requests: IMyLoanRequest[] = [];

    public constructor() {
        super(i18n.global.t(AppLabels.MY_LOANS));
    }

    /** @returns The caller's current loans and loan history. */
    async fetchData(): Promise<IMyLoansData> {
        const [loans, history, requests] = await Promise.all([api.loans.getMyLoans(), api.loans.getMyLoanHistory(), api.loans.getMyRequests()]);
        return {loans, history, requests};
    }

    /** @param data Raw loans and history from the server, or null. */
    setData(data: IMyLoansData | null) {
        this.m_loans = data ? data.loans : [];
        this.m_history = data ? data.history : [];
        this.m_requests = data ? data.requests : [];
    }

    /** @returns The copies currently on loan to the caller. */
    public getLoans(): IMyLoan[] {
        return this.m_loans;
    }

    /** @returns The caller's whole loan history, newest first. */
    public getHistory(): IMyLoanHistoryRow[] {
        return this.m_history;
    }

    /** @returns The caller's pending requests, newest first. */
    public getRequests(): IMyLoanRequest[] {
        return this.m_requests;
    }

    /**
     * Withdraws one of the caller's requests and reloads.
     * @param id Request id.
     */
    public async cancelRequest(id: number) {
        await api.loans.cancelRequest(id);
        await this.__fetchData();
    }
}
