/**
 * Server-side OIDC authorization-code + PKCE (confidential client) - the
 * external-IdP-facing "repository" for the Auth resource (see
 * AuthService.ts), same "data access behind an interface" classification
 * as BookMetadataRepository.ts. The client secret never leaves this
 * process; the browser only sees a redirect to the IdP and a short-lived
 * `oidc_pending` cookie (SameSite=lax so it comes back on the top-level
 * callback navigation).
 */
import {Issuer, generators, Client} from "openid-client";
import jwt from "jsonwebtoken";
import {appService} from "../AppService";
import {SessionCookie} from "../utils/SessionCookie";

/**
 * JWT audience of the short-lived cookie that carries the sign-in state between the redirect to the
 * identity provider and the callback; keeps such a token from being accepted as a session.
 */
const OIDC_PENDING_AUDIENCE = "vaultisse-oidc-pending";

/**
 * The identity data read from the provider's verified ID token or user-info answer.
 */
export interface OidcClaims {
    /** Issuer URL; together with `sub` it identifies the person at the provider. */
    issuer: string;
    /** Stable subject id of the user at the provider. */
    sub: string;
    /** Email address the provider reports. */
    email: string;
    /** Whether the provider says the email address was verified. */
    emailVerified: boolean;
    /** Full name, if the provider sent one. */
    name?: string;
    /** Preferred username, if the provider sent one. */
    preferredUsername?: string;
    /** Values of the configured groups claim; empty when the claim is absent. */
    /** Group names from the IdP, or null when the IdP sent no groups claim at all (then group sync must not run). */
    groups: string[] | null;
}

/**
 * The values stored in the pending-login cookie while the user is at the identity provider.
 */
interface OidcPendingPayload {
    /** Random value that must come back unchanged in the callback (protects against forged callbacks). */
    state: string;
    /** Random value that must appear in the ID token (protects against replayed tokens). */
    nonce: string;
    /** PKCE secret whose hash was sent with the request; needed to redeem the authorization code. */
    codeVerifier: string;
}

/** OIDC authorization-code + PKCE flow against the configured IdP. A static-only utility class - stateless across requests other than the discovered-client cache below (a process-wide singleton, not per-caller state), same treatment as BookMetadataRepository.ts. */
export class OidcRepository {
    /**
     * Discovered client of the identity provider, kept in memory so the discovery document is
     * fetched only once.
     */
    private static cachedClient: Client | null = null;
    /**
     * Issuer the cached client was created for; a different configured issuer discards the cache.
     */
    private static cachedIssuer: string | null = null;

    /** Static-only utility class, never instantiated. */
    private constructor() {
    }

    /** Drops the discovery cache - used by tests after flipping env/config. */
    public static resetOidcClientCache(): void {
        OidcRepository.cachedClient = null;
        OidcRepository.cachedIssuer = null;
    }

    /**
     * Discovers (or reuses the cached) OIDC client for the configured issuer.
     * @returns The discovered client.
     */
    private static async getClient(): Promise<Client> {
        const config = appService.getOidcConfig();
        if (!config) {
            throw new Error("OIDC is not configured");
        }

        if (OidcRepository.cachedClient && OidcRepository.cachedIssuer === config.issuer) {
            return OidcRepository.cachedClient;
        }

        const issuer = await Issuer.discover(config.issuer);
        OidcRepository.cachedClient = new issuer.Client({
            client_id: config.clientId,
            client_secret: config.clientSecret,
            redirect_uris: [config.redirectUri],
            response_types: ["code"],
        });
        OidcRepository.cachedIssuer = config.issuer;
        return OidcRepository.cachedClient;
    }

    /**
     * Signs the pending-authorization payload into a short-lived JWT for the `oidc_pending` cookie.
     * @param payload State/nonce/codeVerifier to carry across the redirect.
     * @returns The signed token.
     */
    private static signPending(payload: OidcPendingPayload): string {
        return jwt.sign(payload, appService.getJwtSecret(), {
            expiresIn: Math.floor(SessionCookie.OIDC_PENDING_MAX_AGE_MS / 1000),
            audience: OIDC_PENDING_AUDIENCE,
            issuer: "vaultisse.com",
        });
    }

    /**
     * Verifies and decodes a pending-authorization cookie value.
     * @param token Raw `oidc_pending` cookie value, if any.
     * @returns The decoded payload, or null if missing/invalid/expired.
     */
    private static verifyPending(token: string | undefined): OidcPendingPayload | null {
        if (!token) {
            return null;
        }

        try {
            return jwt.verify(token, appService.getJwtSecret(), {
                algorithms: ["HS256"],
                audience: OIDC_PENDING_AUDIENCE,
                issuer: "vaultisse.com",
            }) as OidcPendingPayload;
        } catch {
            return null;
        }
    }

    /**
     * Builds the IdP authorize URL and a signed cookie value carrying the
     * matching PKCE verifier / state / nonce.
     * @returns The IdP authorize URL and the signed pending-cookie value.
     */
    public static async beginOidcAuthorization(): Promise<{url: string; pendingToken: string}> {
        const config = appService.getOidcConfig();
        if (!config) {
            throw new Error("OIDC is not configured");
        }

        const client = await OidcRepository.getClient();
        const state = generators.state();
        const nonce = generators.nonce();
        const codeVerifier = generators.codeVerifier();
        const codeChallenge = generators.codeChallenge(codeVerifier);

        // prompt=login: Authentik's implicit-consent flow otherwise reuses the
        // existing IdP session, so every "Sign in with SSO" lands on the same
        // Vaultisse user until someone logs out of Authentik itself.
        const url = client.authorizationUrl({
            scope: config.scopes,
            redirect_uri: config.redirectUri,
            code_challenge: codeChallenge,
            code_challenge_method: "S256",
            state,
            nonce,
            prompt: "login",
        });

        return {url, pendingToken: OidcRepository.signPending({state, nonce, codeVerifier})};
    }

    /**
     * Checks whether a raw claim value represents "verified".
     * @param value Raw `email_verified` claim value.
     * @returns Whether it's truthy in either boolean or string form.
     */
    private static isEmailVerified(value: unknown): boolean {
        return value === true || value === "true";
    }

    /**
     * Builds normalized claims from the ID token, falling back to userinfo for fields the ID token omitted.
     * @param idToken Decoded ID token claims.
     * @param userinfo Userinfo endpoint response, if it was fetched.
     * @returns The normalized claims.
     */
    private static claimsFromIdTokenAndUserinfo(
        idToken: {sub: string; iss: string; email?: string; email_verified?: boolean | string; name?: string; preferred_username?: string; [claim: string]: unknown},
        userinfo: {email?: string; email_verified?: boolean; name?: string; preferred_username?: string; [claim: string]: unknown} | null
    ): OidcClaims {
        const sub = (idToken.sub || "").trim();
        if (!sub) {
            throw new Error("OIDC token has no subject");
        }

        const email = (idToken.email || userinfo?.email || "").trim();
        if (!email) {
            throw new Error("OIDC account has no email");
        }

        return {
            issuer: idToken.iss,
            sub,
            email,
            emailVerified: OidcRepository.isEmailVerified(idToken.email_verified) || OidcRepository.isEmailVerified(userinfo?.email_verified),
            name: (idToken.name || userinfo?.name || "").trim() || undefined,
            preferredUsername: (idToken.preferred_username || userinfo?.preferred_username || "").trim() || undefined,
            groups: OidcRepository.readGroups(idToken, userinfo),
        };
    }

    /**
     * Reads the configured groups claim (ID token first, then userinfo). IdPs emit it as an array, or occasionally a single string.
     * @param idToken Decoded ID token claims.
     * @param userinfo Userinfo endpoint response, if it was fetched.
     * @returns The group names, or null when the claim is absent (group sync must then be skipped).
     */
    private static readGroups(idToken: Record<string, unknown>, userinfo: Record<string, unknown> | null): string[] | null {
        const claim = appService.getOidcConfig()?.groupsClaim;
        if (!claim) {
            return null;
        }
        const value = idToken[claim] ?? userinfo?.[claim];
        if (value === undefined) {
            return null;
        }
        const list = Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
        return list.filter((g): g is string => typeof g === "string");
    }

    /**
     * Validates the callback query against the pending cookie, exchanges the
     * code, and returns the IdP claims (ID token, falling back to userinfo
     * for email/name when the ID token omitted them).
     *
     * @param query Callback query params (code/state/iss/scope, or an IdP-reported error).
     * @param pendingToken Raw `oidc_pending` cookie value.
     * @returns The normalized IdP claims.
     */
    public static async completeOidcAuthorization(
        query: {code?: string; state?: string; iss?: string; scope?: string; error?: string; error_description?: string},
        pendingToken: string | undefined
    ): Promise<OidcClaims> {
        if (query.error) {
            throw new Error(query.error_description || query.error);
        }

        const pending = OidcRepository.verifyPending(pendingToken);
        if (!pending || !query.code || !query.state || pending.state !== query.state) {
            throw new Error("Invalid or expired SSO login");
        }

        const config = appService.getOidcConfig();
        if (!config) {
            throw new Error("OIDC is not configured");
        }

        const callbackParams: Record<string, string> = {
            code: query.code,
            state: query.state,
        };
        if (query.iss) {
            callbackParams.iss = query.iss;
        }
        if (query.scope) {
            callbackParams.scope = query.scope;
        }

        const client = await OidcRepository.getClient();
        const tokenSet = await client.callback(
            config.redirectUri,
            callbackParams,
            {code_verifier: pending.codeVerifier, state: pending.state, nonce: pending.nonce}
        );

        const idToken = tokenSet.claims();
        let userinfo: {email?: string; email_verified?: boolean; name?: string; preferred_username?: string; [claim: string]: unknown} | null = null;
        const groupClaim = config.groupsClaim;
        const needsGroups = idToken[groupClaim] === undefined;
        if ((!idToken.email || needsGroups) && tokenSet.access_token) {
            try {
                userinfo = await client.userinfo(tokenSet.access_token);
            } catch {
                userinfo = null;
            }
        }

        return OidcRepository.claimsFromIdTokenAndUserinfo(idToken, userinfo);
    }
}
