/**
 * Client of the admin portal API (`/api/admin/*`). Separate from {@link createApiClient} because it talks
 * to a different origin/port (the admin listener) with a different session, and has two behaviours of its
 * own: when the session is gone it calls `onSessionExpired`, and when the server asks for a fresh
 * password + code check before a dangerous action (403 `reauthRequired`) it calls `reauth` and, if that
 * succeeds, repeats the request - so a caller just awaits the action and the UI handles the prompt.
 *
 * @example
 * const admin = createAdminApiClient({
 *     onSessionExpired: () => router.push("/login"),
 *     reauth: () => askForPasswordAndCode(),   // resolves true once POST /auth/reauth succeeded
 * });
 * await admin.users.remove(12, "alice");
 */
import axios, {AxiosError, AxiosInstance, AxiosRequestConfig} from "axios";
import type {
    IAdminSignIns, IAdminSignInAttempt, IJob, IJobRun, IRetentionItem, ClearScope, PreviousAdmins, IClearCounts, IMergeResult, IChartsData, IAccountNote, IAdminSession, IDataRequest, DataRequestKind, IWebhook, IWebhookDelivery, IWebhookEvent, IWebhookInput,
    AdminLoginStep, AdminRole, IAccountDetail, IAccount, IAdminSelf, IAdminUser, IAdminVault, IAuditEntry, IBlockedIp, IDeletionRequestResult,
    IEnrollConfirm, IEnrollStart, ILockout, IOverview, IPaged, IPlan, IPlanInput, IScheduledDeletion, ISecurityEvent, ISecuritySummary,
    ILoginMap, IComplianceOverview, IControlInput, IRegisterEntry, IRegisterInput, RegisterKind, IIncident, IIncidentInput, IAccessReview, IAnnouncement, IBroadcast, IBroadcastAudience, IBroadcastPreview, IBulkResult, IInactivityPreview, IMaintenance, ITermsCounts, ITermsRow, AnnouncementLevel, BroadcastAudience, BulkAccountAction, TermsDocument, TermsStatus, IMailEntry, IOnboardingStatus, INotificationEntry, INotificationsOverview, ISystemDetails, IVersionStatus, IServerLog, ISettingGroup, ISystemInfo, ITopIp, ITraffic, IUserSession, IVaultDetail, IActivityEntry, SettingChanges, UserStatus,
} from "@vaultisse/types/admin/IAdmin";

/**
 * Options for creating the admin API client.
 */
export interface AdminClientOptions {
    /** Origin of the admin listener, without a path. Omit for same-origin (the admin web app itself). */
    baseURL?: string;
    /** The session is gone (401 `sessionExpired`): show the login screen. */
    onSessionExpired?: () => void;
    /** Any other failed request that isn't handled by the caller (`suppressErrorDialog`). */
    onError?: (error: AxiosError<{message?: string}>) => void;
    /** Ask the admin for password + code and call `POST /auth/reauth`; resolve true on success. */
    reauth?: () => Promise<boolean>;
}

/**
 * A query-string object; null/undefined values are dropped before the request is sent.
 */
type Query = Record<string, string | number | boolean | undefined | null>;

/** Strips undefined/empty values so they don't show up in the query string. */
function clean(query: Query = {}): Query {
    return Object.fromEntries(Object.entries(query).filter(([, value]) => value !== undefined && value !== null && value !== ""));
}

/** Everything the admin portal can do, grouped like its pages. */
export interface AdminApiClient {
    /** The underlying axios instance, for requests no helper covers. */
    http: AxiosInstance;
    /** Sign-in, two-factor verification, enrolment and the signed-in admin's own account. */
    auth: {
        /** Step 1: checks email and password and reports which verification step comes next. */
        login(email: string, password: string): Promise<{next: AdminLoginStep}>;
        /** Step 2: verifies the authenticator code or a one-time backup code. */
        verifyCode(input: {code?: string; backupCode?: string}): Promise<void>;
        /** Starts two-factor enrolment and returns the secret/QR data to scan. */
        enrollStart(): Promise<IEnrollStart>;
        /** Confirms enrolment with the first code and returns the backup codes. */
        enrollConfirm(code: string): Promise<IEnrollConfirm>;
        /** The signed-in admin (profile, role and session state). */
        me(): Promise<IAdminSelf>;
        /** Ends the current admin session. */
        logout(): Promise<void>;
        /** Re-verifies the admin with password plus code and returns a short-lived token for sensitive actions. */
        reauth(password: string, input: {code?: string; backupCode?: string}): Promise<string>;
        /** Changes the signed-in admin's password. */
        changePassword(currentPassword: string, newPassword: string): Promise<void>;
    };
    /** Headline numbers for the overview page (accounts, vaults, activity). */
    overview(): Promise<IOverview>;
    /** Time series for the overview charts over the last `days` days. */
    overviewCharts(days: number): Promise<IChartsData>;
    /** Runtime health and resource figures of the server. */
    system(): Promise<ISystemInfo>;
    /** Banner announcements and maintenance mode shown to every user. */
    announcements: {
        /** Lists all announcements plus the current maintenance state. */
        list(): Promise<{items: IAnnouncement[]; maintenance: IMaintenance}>;
        /** Creates an announcement, optionally scheduled between `startsAt` and `endsAt`. */
        create(input: {message: string; level: AnnouncementLevel; startsAt?: string | null; endsAt?: string | null}): Promise<void>;
        /** Replaces an announcement's text, level, schedule and enabled flag. */
        update(id: number, input: {message: string; level: AnnouncementLevel; startsAt: string; endsAt: string | null; enabled: boolean}): Promise<void>;
        /** Deletes an announcement. */
        remove(id: number): Promise<void>;
        /** Read-only mode for the whole app. Turning it on needs a fresh verification (handled by the client). */
        setMaintenance(enabled: boolean, message?: string): Promise<IMaintenance>;
    };
    /** Geographic view of sign-ins. */
    map: {
        /** Sign-in locations grouped by place over the last `days` days. */
        logins(days: number): Promise<ILoginMap>;
    };
    /** Compliance (GDPR) controls, registers, incidents and access reviews. */
    compliance: {
        /** Controls checklist with status and evidence. */
        overview(): Promise<IComplianceOverview>;
        /** Saves the status and notes of one control. */
        saveControl(id: string, input: IControlInput): Promise<void>;
        /** Lists register entries, optionally of one kind (e.g. processing activities, processors). */
        register(kind?: RegisterKind): Promise<IRegisterEntry[]>;
        /** Adds a register entry. */
        createRegister(input: IRegisterInput): Promise<void>;
        /** Updates a register entry. */
        updateRegister(id: number, input: IRegisterInput): Promise<void>;
        /** Deletes a register entry. */
        removeRegister(id: number): Promise<void>;
        /** Lists the data-breach incident log. */
        incidents(): Promise<IIncident[]>;
        /** Records a new incident. */
        createIncident(input: IIncidentInput): Promise<void>;
        /** Updates an incident (status, assessment, notifications). */
        updateIncident(id: number, input: IIncidentInput): Promise<void>;
        /** Lists admin accounts and their last access review. */
        access(): Promise<IAccessReview[]>;
        /** Confirms the access review for the given admins (all when omitted) and returns how many were confirmed. */
        confirmAccess(ids?: number[]): Promise<number>;
    };
    /** Broadcast e-mails to groups of users. */
    broadcast: {
        /** The available audiences with their size, and whether mail sending is configured. */
        audiences(): Promise<{items: IBroadcastAudience[]; mailEnabled: boolean}>;
        /** Previews the rendered message and how many people it would reach. */
        preview(input: {audience: BroadcastAudience; subject: string; body: string}): Promise<IBroadcastPreview>;
        /** Sends a test message to the signed-in admin only. */
        test(input: {subject: string; body: string}): Promise<{ok: boolean; error: string | null; to: string}>;
        /** Sends the broadcast; `expectedCount` guards against the audience changing since the preview. */
        send(input: {audience: BroadcastAudience; subject: string; body: string; expectedCount: number}): Promise<IBroadcast>;
        /** Pages through past broadcasts. */
        list(query: {page?: number; pageSize?: number}): Promise<IPaged<IBroadcast>>;
        /** One broadcast with its delivery status. */
        get(id: number): Promise<IBroadcast>;
        /** Cancels a broadcast that has not been fully sent. */
        cancel(id: number): Promise<void>;
    };
    /** Inactive-account clean-up. */
    inactivity: {
        /** Accounts that are inactive for `days` and will be warned or removed within `horizon` days. */
        preview(query: {days?: number; horizon?: number}): Promise<IInactivityPreview>;
        /** Excludes an account from automatic inactivity removal. */
        keep(id: number): Promise<void>;
    };
    /** Acceptance of terms and privacy documents by users. */
    terms: {
        /** Acceptance counters per document. */
        summary(): Promise<Record<TermsDocument, ITermsCounts>>;
        /** Pages through users with their acceptance status for one document. */
        list(query: {doc: TermsDocument; status?: TermsStatus; search?: string; page?: number; pageSize?: number}): Promise<IPaged<ITermsRow>>;
        /** URL of the CSV export (same origin, so the session cookie authorises the download). */
        exportUrl(query: {doc: TermsDocument; status?: TermsStatus; search?: string}): string;
    };
    /** First-run setup wizard. */
    onboarding: {
        /** Which onboarding steps are done. */
        status(): Promise<IOnboardingStatus>;
        /** Marks the onboarding as finished. */
        complete(): Promise<void>;
    };
    /** The System page: version and updates, database, migrations, runtime. */
    systemDetails(): Promise<ISystemDetails>;
    /** Checks whether a newer release is available. */
    checkUpdates(): Promise<IVersionStatus>;
    /** Email notifications to admins about system events. */
    notifications: {
        /** Settings and recipients overview. */
        overview(): Promise<INotificationsOverview>;
        /** Pages through sent notifications. */
        history(query: {page?: number; pageSize?: number}): Promise<IPaged<INotificationEntry>>;
        /** Subscribe/unsubscribe yourself (`adminId` omitted) or, as a superadmin, another admin. */
        setSubscription(notifyEmail: boolean, adminId?: number): Promise<void>;
        /** Sends a test notification to the signed-in admin. */
        test(): Promise<{ok: boolean; error: string | null; to: string}>;
    };
    /** Runtime-editable application settings, grouped. */
    settings: {
        /** All setting groups with current values and defaults. */
        list(): Promise<ISettingGroup[]>;
        /** Saves changed values and returns the refreshed groups. */
        update(changes: SettingChanges): Promise<ISettingGroup[]>;
        /** `unsaved`: SMTP_* values typed in the form but not saved yet; a secret left out keeps the saved one. */
        /** Tries an API key against its provider: the typed value, or the saved one when omitted. */
        testKey(key: string, value?: string): Promise<{ok: boolean; message: string}>;
        /** Danger zone, step 1: emails a one-time code to the signed-in admin. Needs a fresh verification. */
        resetRequest(): Promise<{sentTo: string; expiresAt: string}>;
        /** Danger zone, step 2: with the emailed code and the word RESET, removes every saved setting. */
        resetConfirm(code: string): Promise<{removed: number; groups: ISettingGroup[]}>;
        /** Sends a test e-mail using the stored (or given unsaved) SMTP settings. */
        testEmail(to: string, unsaved?: Record<string, string>): Promise<{ok: boolean; error: string | null}>;
    };
    /** User accounts of the library app. */
    users: {
        /** Pages through accounts with search, status and tag filters. */
        list(query: {search?: string; status?: UserStatus; tag?: string; sort?: string; page?: number; pageSize?: number}): Promise<IPaged<IAccount>>;
        /** One account with its vaults, notes and recent activity. */
        get(id: number): Promise<IAccountDetail>;
        /** Private admin notes and tags (never shown to the user). */
        tags(): Promise<{tag: string; count: number}[]>;
        /** Replaces the account's tags and returns the saved list. */
        setTags(id: number, tags: string[]): Promise<string[]>;
        /** Adds a private note and returns all notes. */
        addNote(id: number, body: string): Promise<IAccountNote[]>;
        /** Removes a note and returns the remaining ones. */
        removeNote(id: number, noteId: number): Promise<IAccountNote[]>;
        /** Approves a pending registration. */
        approve(id: number): Promise<void>;
        /** Disables the account, optionally with a reason shown in the log. */
        disable(id: number, reason?: string): Promise<void>;
        /** Re-enables a disabled account. */
        enable(id: number): Promise<void>;
        /** Ends all of the user's sessions. */
        forceLogout(id: number): Promise<void>;
        /** Removes the user's two-factor setup so they can enrol again. */
        resetTwoFactor(id: number): Promise<void>;
        /** Deletes the account; the name must be typed as `confirm`. Without `immediate` it is scheduled with a grace period. */
        remove(id: number, confirm: string, immediate?: boolean): Promise<IDeletionRequestResult>;
        /** Changes the email address. Needs a fresh verification (handled by the client). */
        changeEmail(id: number, email: string, verified: boolean): Promise<{email: string; verified: boolean; notified: boolean}>;
        /** Folds the account `sourceId` into this one and deletes it. `confirm` is the source's username. */
        merge(id: number, sourceId: number, confirm: string): Promise<IMergeResult>;
        /** The same action on many accounts: a selection (`ids`) or everyone with a status (`status`). */
        bulk(action: BulkAccountAction, target: {ids?: number[]; status?: UserStatus}, extra?: {reason?: string; confirm?: string}): Promise<IBulkResult>;
    };
    /** Vaults (libraries). */
    vaults: {
        /** Pages through vaults with search and status filters. */
        list(query: {search?: string; status?: string; page?: number; pageSize?: number}): Promise<IPaged<IAdminVault>>;
        /** One vault with members, usage and plan. */
        get(id: number): Promise<IVaultDetail>;
        /** Suspends a vault, optionally with a reason. */
        suspend(id: number, reason?: string): Promise<void>;
        /** Lifts a suspension. */
        unsuspend(id: number): Promise<void>;
        /** Assigns a plan (null for none). */
        setPlan(id: number, planId: number | null): Promise<void>;
        /** Deletes the vault; the name must be typed as `confirm`. Without `immediate` it is scheduled with a grace period. */
        remove(id: number, confirm: string, immediate?: boolean): Promise<IDeletionRequestResult>;
        /** Makes a member the admin of the vault. */
        transfer(id: number, toUserId: number, previous: PreviousAdmins): Promise<{vault: string; newAdmin: string; changed: number}>;
        /** How much of each kind of content the vault holds (counts only). */
        content(id: number): Promise<{vault: {id: number; name: string}; counts: IClearCounts}>;
        /** Deletes the chosen kinds of content. `confirm` is the vault's name. Cannot be undone. */
        clear(id: number, scopes: ClearScope[], confirm: string): Promise<{removed: Record<string, number>; counts: IClearCounts}>;
    };
    /** Subscription plans and their limits. */
    plans: {
        /** All plans. */
        list(): Promise<IPlan[]>;
        /** Creates a plan with a unique code. */
        create(input: IPlanInput & {code: string}): Promise<void>;
        /** Updates a plan's name, limits and features. */
        update(id: number, input: IPlanInput): Promise<void>;
        /** Deletes a plan. */
        remove(id: number): Promise<void>;
        /** Marks a plan as the default for new vaults (null clears it). */
        setDefault(id: number | null): Promise<void>;
    };
    /** Scheduled account/vault deletions. */
    deletions: {
        /** Pages through scheduled deletions, optionally only the open ones. */
        list(query: {open?: boolean; page?: number; pageSize?: number}): Promise<IPaged<IScheduledDeletion>>;
        /** Cancels a scheduled deletion. */
        cancel(id: number): Promise<void>;
        /** Runs a scheduled deletion now. */
        execute(id: number): Promise<void>;
    };
    /** Security monitoring: events, lockouts, blocked addresses, sessions. */
    security: {
        /** Counters for the security overview. */
        summary(): Promise<ISecuritySummary>;
        /** Request traffic figures. */
        traffic(): Promise<ITraffic>;
        /** Pages through security events with type and IP filters. */
        events(query: {type?: string; ip?: string; page?: number; pageSize?: number}): Promise<IPaged<ISecurityEvent>>;
        /** Most active IP addresses within the last `hours` hours. */
        topIps(hours: number): Promise<ITopIp[]>;
        /** Accounts currently locked after failed sign-ins. */
        lockouts(): Promise<ILockout[]>;
        /** Unlocks an account. */
        clearLockout(userId: number): Promise<void>;
        /** Addresses on the block list. */
        blockedIps(): Promise<IBlockedIp[]>;
        /** Blocks an IP, optionally with a reason and for a number of hours (null for permanent). */
        blockIp(ip: string, reason?: string, hours?: number | null): Promise<void>;
        /** Removes an IP from the block list. */
        unblockIp(ip: string): Promise<void>;
        /** Pages through active user sessions. */
        sessions(query: {page?: number; pageSize?: number}): Promise<IPaged<IUserSession>>;
        /** Ends one user session. */
        revokeSession(id: number): Promise<void>;
    };
    /** Log viewers. */
    logs: {
        /** Pages through the user activity log. */
        activity(query: {action?: string; actorId?: number; ip?: string; page?: number; pageSize?: number}): Promise<IPaged<IActivityEntry>>;
        /** Tail of the server log, filtered by level and text. */
        server(query: {lines?: number; level?: string; q?: string}): Promise<IServerLog>;
        /** Pages through the outgoing mail log. */
        mail(query: {status?: string; q?: string; page?: number; pageSize?: number}): Promise<IPaged<IMailEntry>>;
        /** Pages through the admin audit trail. */
        audit(query: {action?: string; adminId?: number; entityType?: string; page?: number; pageSize?: number}): Promise<IPaged<IAuditEntry>>;
    };
    /** Admin accounts of this console. */
    admins: {
        /** All admins with role and status. */
        list(): Promise<IAdminUser[]>;
        /** Creates an admin with an initial password. */
        create(input: {email: string; name: string; password: string; role: AdminRole}): Promise<void>;
        /** Changes an admin's role or disables/enables them. */
        update(id: number, input: {role?: AdminRole; disabled?: boolean}): Promise<void>;
        /** Removes an admin's two-factor setup. */
        resetTwoFactor(id: number): Promise<void>;
        /** Deletes an admin. */
        remove(id: number): Promise<void>;
        /** Live admin sessions (a read-only admin sees only their own). */
        sessions(): Promise<IAdminSession[]>;
        /** Ends another admin's session. Needs a fresh verification (handled by the client). */
        revokeSession(id: number): Promise<void>;
    };
    /** Background jobs. */
    jobs: {
        /** All jobs with schedule and last result. */
        list(): Promise<IJob[]>;
        /** Runs it now. A job that deletes data needs a fresh verification (handled by the client). */
        run(id: string): Promise<IJobRun>;
        /** Recent runs of one job. */
        history(id: string): Promise<IJobRun[]>;
    };
    /** Data retention rules. */
    retention: {
        /** The retention rules and the minimum audit-log retention in days. */
        list(): Promise<{items: IRetentionItem[]; auditFloorDays: number}>;
    };
    /** Who tried to sign in to this console: a timeline, one row per address with its place, and the attempts themselves. */
    adminSignIns: {
        /** Sign-in timeline and per-address summary over the last `days` days. */
        overview(days: number): Promise<IAdminSignIns>;
        /** Pages through individual sign-in attempts, filterable by result and IP. */
        attempts(query: {days: number; result?: "ok" | "failed"; ip?: string; page?: number; pageSize?: number}): Promise<IPaged<IAdminSignInAttempt>>;
    };
    /** Data-subject requests (access, erasure, ...) with their deadlines. */
    dataRequests: {
        /** Lists requests, optionally by status, with open/overdue counters. */
        list(status?: string): Promise<{items: IDataRequest[]; counts: {open: number; overdue: number}}>;
        /** Logs a new request, linked to an account or entered by hand. */
        create(input: {kind: DataRequestKind; userId?: number; email?: string; name?: string; receivedAt?: string; notes?: string}): Promise<IDataRequest>;
        /** Extends the deadline, with a reason. */
        extend(id: number, reason: string): Promise<IDataRequest>;
        /** Closes a request as completed or rejected, recording the resolution. */
        close(id: number, outcome: "completed" | "rejected", resolution: string): Promise<IDataRequest>;
        /** Carries out an erasure request through the deletion flow. */
        erase(id: number, immediate?: boolean): Promise<{executed: boolean; executeAfter: string | null; item: IDataRequest}>;
        /** A one-minute link that downloads the personal-data export (ZIP) of an account. Needs a fresh verification. */
        exportLink(userId: number): Promise<string>;
    };
    /** Outgoing webhooks for admin events. */
    webhooks: {
        /** Lists webhooks and the events they can subscribe to. */
        list(): Promise<{items: IWebhook[]; events: IWebhookEvent[]}>;
        /** Creates a webhook. */
        create(input: IWebhookInput): Promise<IWebhook>;
        /** Without a target (`url`, `token`+`chatId`) the saved one stays. */
        update(id: number, input: {name: string; events: string[]; url?: string; token?: string; chatId?: string; secret?: string}): Promise<IWebhook>;
        /** Switches a webhook on or off. */
        setEnabled(id: number, enabled: boolean): Promise<void>;
        /** Deletes a webhook. */
        remove(id: number): Promise<void>;
        /** Sends a test delivery. */
        test(id: number): Promise<{ok: boolean; error: string | null}>;
        /** Recent delivery attempts of a webhook. */
        deliveries(id: number): Promise<IWebhookDelivery[]>;
    };
}

/**
 * @param options See {@link AdminClientOptions}.
 * @returns The admin API client.
 */
export function createAdminApiClient(options: AdminClientOptions = {}): AdminApiClient {
    const http = axios.create({
        baseURL: `${(options.baseURL ?? "").replace(/\/+$/, "")}/api/admin`,
        withCredentials: true,
    });

    http.interceptors.response.use(
        (response) => response,
        async (error: AxiosError<{message?: string; sessionExpired?: boolean; reauthRequired?: boolean}>) => {
            const config = error.config as (AxiosRequestConfig & {_retried?: boolean}) | undefined;
            if (error.response?.status === 401 && error.response.data?.sessionExpired) {
                options.onSessionExpired?.();
                return Promise.reject(error);
            }
            if (error.response?.status === 403 && error.response.data?.reauthRequired && options.reauth && config && !config._retried) {
                if (await options.reauth()) {
                    config._retried = true;
                    return http.request(config);
                }
                return Promise.reject(error);
            }
            if (!config?.suppressErrorDialog) {
                options.onError?.(error);
            }
            return Promise.reject(error);
        }
    );

    /** GET helper: sends the query without empty values and returns the response body. */
    const get = async <T>(url: string, query?: Query): Promise<T> => (await http.get<T>(url, {params: clean(query)})).data;
    /** POST helper: returns the response body. */
    const post = async <T = void>(url: string, body: object = {}): Promise<T> => (await http.post<T>(url, body)).data;
    /** PUT helper: returns the response body. */
    const put = async <T = void>(url: string, body: object = {}): Promise<T> => (await http.put<T>(url, body)).data;
    /** PATCH helper: returns the response body. */
    const patch = async <T = void>(url: string, body: object = {}): Promise<T> => (await http.patch<T>(url, body)).data;
    /** DELETE helper: optional JSON body, returns the response body. */
    const del = async <T = void>(url: string, body?: object): Promise<T> => (await http.delete<T>(url, {data: body})).data;

    return {
        http,
        auth: {
            // The login steps report wrong passwords/codes themselves, in the form.
            login: async (email, password) => (await http.post("/auth/login", {email, password}, {suppressErrorDialog: true})).data,
            verifyCode: async (input) => { await http.post("/auth/2fa", input, {suppressErrorDialog: true}); },
            enrollStart: async () => (await http.post("/auth/enroll/start", {}, {suppressErrorDialog: true})).data,
            enrollConfirm: async (code) => (await http.post("/auth/enroll/confirm", {code}, {suppressErrorDialog: true})).data,
            me: async () => (await http.get("/auth/me", {suppressErrorDialog: true})).data,
            logout: () => post("/auth/logout"),
            reauth: async (password, input) => (await http.post("/auth/reauth", {password, ...input}, {suppressErrorDialog: true})).data.reauthUntil,
            changePassword: async (currentPassword, newPassword) => { await http.post("/auth/password", {currentPassword, newPassword}, {suppressErrorDialog: true}); },
        },
        overview: () => get("/overview"),
        overviewCharts: (days) => get("/overview/charts", {days}),
        system: () => get("/system"),
        announcements: {
            list: () => get("/announcements"),
            create: (input) => post("/announcements", input),
            update: (id, input) => put(`/announcements/${id}`, input),
            remove: (id) => del(`/announcements/${id}`),
            setMaintenance: async (enabled, message) => (await put<{maintenance: IMaintenance}>("/announcements/maintenance", {enabled, message})).maintenance,
        },
        map: {
            logins: (days) => get("/map/logins", {days}),
        },
        compliance: {
            overview: () => get("/compliance"),
            saveControl: (id, input) => put(`/compliance/controls/${encodeURIComponent(id)}`, input),
            register: async (kind) => (await get<{items: IRegisterEntry[]}>("/compliance/register", {kind})).items,
            createRegister: (input) => post("/compliance/register", input),
            updateRegister: (id, input) => put(`/compliance/register/${id}`, input),
            removeRegister: (id) => del(`/compliance/register/${id}`),
            incidents: async () => (await get<{items: IIncident[]}>("/compliance/incidents")).items,
            createIncident: (input) => post("/compliance/incidents", input),
            updateIncident: (id, input) => put(`/compliance/incidents/${id}`, input),
            access: async () => (await get<{items: IAccessReview[]}>("/compliance/access")).items,
            confirmAccess: async (ids) => (await post<{confirmed: number}>("/compliance/access", {ids})).confirmed,
        },
        broadcast: {
            audiences: () => get("/broadcast/audiences"),
            preview: (input) => post("/broadcast/preview", input),
            test: (input) => post("/broadcast/test", input),
            send: async (input) => (await post<{broadcast: IBroadcast}>("/broadcast", input)).broadcast,
            list: (query) => get("/broadcast", query),
            get: async (id) => (await get<{broadcast: IBroadcast}>(`/broadcast/${id}`)).broadcast,
            cancel: (id) => post(`/broadcast/${id}/cancel`),
        },
        inactivity: {
            preview: (query) => get("/inactivity", query),
            keep: (id) => post(`/inactivity/${id}/keep`),
        },
        terms: {
            summary: () => get("/terms/summary"),
            list: (query) => get("/terms/list", query),
            exportUrl: (query) => `${http.defaults.baseURL}/terms/export.csv?${new URLSearchParams(Object.entries(clean(query)).map(([k, v]) => [k, String(v)])).toString()}`,
        },
        onboarding: {
            status: () => get("/onboarding"),
            complete: () => post("/onboarding/complete"),
        },
        systemDetails: () => get("/system/details"),
        checkUpdates: () => post("/system/check-updates"),
        notifications: {
            overview: () => get("/notifications"),
            history: (query) => get("/notifications/history", query),
            setSubscription: (notifyEmail, adminId) => adminId === undefined ? put("/notifications/me", {notifyEmail}) : patch(`/notifications/recipients/${adminId}`, {notifyEmail}),
            test: () => post("/notifications/test"),
        },
        settings: {
            list: async () => (await get<{groups: ISettingGroup[]}>("/settings")).groups,
            update: async (changes) => (await put<{groups: ISettingGroup[]}>("/settings", {changes})).groups,
            testKey: (key, value) => post("/settings/test-key", {key, value}),
            resetRequest: () => post("/settings/reset/request"),
            // A wrong code is explained inline by the dialog, so no extra toast.
            resetConfirm: async (code) => (await http.post("/settings/reset/confirm", {code, confirm: "RESET"}, {suppressErrorDialog: true})).data,
            testEmail: (to, unsaved) => post("/settings/test-email", {to, settings: unsaved}),
        },
        users: {
            list: (query) => get("/users", query),
            get: (id) => get(`/users/${id}`),
            approve: (id) => post(`/users/${id}/approve`),
            disable: (id, reason) => post(`/users/${id}/disable`, {reason}),
            enable: (id) => post(`/users/${id}/enable`),
            forceLogout: (id) => post(`/users/${id}/force-logout`),
            resetTwoFactor: (id) => post(`/users/${id}/reset-2fa`),
            remove: (id, confirm, immediate = false) => del(`/users/${id}`, {confirm, immediate}),
            changeEmail: (id, email, verified) => post(`/users/${id}/email`, {email, verified}),
            merge: (id, sourceId, confirm) => post(`/users/${id}/merge`, {sourceId, confirm}),
            bulk: (action, target, extra) => post("/users/bulk", {action, ...target, ...extra}),
            tags: async () => (await get<{items: {tag: string; count: number}[]}>("/users/tags")).items,
            setTags: async (id, tags) => (await put<{tags: string[]}>(`/users/${id}/tags`, {tags})).tags,
            addNote: async (id, body) => (await post<{notes: IAccountNote[]}>(`/users/${id}/notes`, {body})).notes,
            removeNote: async (id, noteId) => (await del<{notes: IAccountNote[]}>(`/users/${id}/notes/${noteId}`)).notes,
        },
        vaults: {
            list: (query) => get("/vaults", query),
            get: (id) => get(`/vaults/${id}`),
            suspend: (id, reason) => post(`/vaults/${id}/suspend`, {reason}),
            unsuspend: (id) => post(`/vaults/${id}/unsuspend`),
            setPlan: (id, planId) => put(`/vaults/${id}/plan`, {planId}),
            remove: (id, confirm, immediate = false) => del(`/vaults/${id}`, {confirm, immediate}),
            transfer: (id, toUserId, previous) => post(`/vaults/${id}/transfer`, {toUserId, previous}),
            content: (id) => get(`/vaults/${id}/content`),
            clear: (id, scopes, confirm) => post(`/vaults/${id}/clear`, {scopes, confirm}),
        },
        plans: {
            list: async () => (await get<{items: IPlan[]}>("/plans")).items,
            create: (input) => post("/plans", input),
            update: (id, input) => put(`/plans/${id}`, input),
            remove: (id) => del(`/plans/${id}`),
            setDefault: (id) => put("/plans/default", {planId: id}),
        },
        deletions: {
            list: (query) => get("/deletions", query),
            cancel: (id) => post(`/deletions/${id}/cancel`),
            execute: (id) => post(`/deletions/${id}/execute`),
        },
        security: {
            summary: () => get("/security/summary"),
            traffic: () => get("/security/traffic"),
            events: (query) => get("/security/events", query),
            topIps: async (hours) => (await get<{items: ITopIp[]}>("/security/top-ips", {hours})).items,
            lockouts: async () => (await get<{items: ILockout[]}>("/security/lockouts")).items,
            clearLockout: (userId) => post(`/security/lockouts/${userId}/clear`),
            blockedIps: async () => (await get<{items: IBlockedIp[]}>("/security/blocked-ips")).items,
            blockIp: (ip, reason, hours) => post("/security/blocked-ips", {ip, reason, hours}),
            unblockIp: (ip) => del(`/security/blocked-ips/${encodeURIComponent(ip)}`),
            sessions: (query) => get("/security/sessions", query),
            revokeSession: (id) => post(`/security/sessions/${id}/revoke`),
        },
        logs: {
            activity: (query) => get("/logs/activity", query),
            server: (query) => get("/logs/server", query),
            mail: (query) => get("/logs/mail", query),
            audit: (query) => get("/logs/audit", query),
        },
        admins: {
            list: async () => (await get<{items: IAdminUser[]}>("/admins")).items,
            create: (input) => post("/admins", input),
            update: (id, input) => patch(`/admins/${id}`, input),
            resetTwoFactor: (id) => post(`/admins/${id}/reset-2fa`),
            remove: (id) => del(`/admins/${id}`),
            sessions: async () => (await get<{items: IAdminSession[]}>("/admins/sessions")).items,
            revokeSession: (id) => post(`/admins/sessions/${id}/revoke`),
        },
        jobs: {
            list: async () => (await get<{items: IJob[]}>("/jobs")).items,
            run: async (id) => (await post<{run: IJobRun}>(`/jobs/${id}/run`)).run,
            history: async (id) => (await get<{items: IJobRun[]}>(`/jobs/${id}/history`)).items,
        },
        retention: {
            list: () => get("/retention"),
        },
        adminSignIns: {
            overview: (days) => get("/admin-signins", {days}),
            attempts: (query) => get("/admin-signins/attempts", query),
        },
        dataRequests: {
            list: (status) => get("/data-requests", {status}),
            create: async (input) => (await post<{item: IDataRequest}>("/data-requests", input)).item,
            extend: async (id, reason) => (await post<{item: IDataRequest}>(`/data-requests/${id}/extend`, {reason})).item,
            close: async (id, outcome, resolution) => (await post<{item: IDataRequest}>(`/data-requests/${id}/close`, {outcome, resolution})).item,
            erase: (id, immediate = false) => post(`/data-requests/${id}/erase`, {immediate}),
            exportLink: async (userId) => (await post<{url: string}>(`/data-requests/export/${userId}`)).url,
        },
        webhooks: {
            list: () => get("/webhooks"),
            create: async (input) => (await post<{item: IWebhook}>("/webhooks", input)).item,
            update: async (id, input) => (await put<{item: IWebhook}>(`/webhooks/${id}`, input)).item,
            setEnabled: (id, enabled) => patch(`/webhooks/${id}`, {enabled}),
            remove: (id) => del(`/webhooks/${id}`),
            test: (id) => post(`/webhooks/${id}/test`),
            deliveries: async (id) => (await get<{items: IWebhookDelivery[]}>(`/webhooks/${id}/deliveries`)).items,
        },
    };
}
