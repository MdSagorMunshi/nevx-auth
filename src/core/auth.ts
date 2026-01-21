/**
 * @file auth.ts
 * @description Main SDK entry point.
 */

import { NevxConfig, ChallengeParams, SignedChallenge, Session, AuthenticatedUser } from './types';
import { createChallenge } from './challenge';
import { verifyChallenge } from './verify';
import { createSession, isSessionValid } from './session';
import { verifyDomainBinding } from '../utils/domain';
import { AuthError } from '../utils/errors';
import { parseISO } from '../utils/time';
import { VaultManager } from '../features/vault';
import { AuditManager } from '../features/audit';
import { SecurityManager } from '../features/security';

/**
 * NevxAuth SDK
 * Stateless, client-side Web3 authentication.
 */
export class NevxAuth {
    private session: Session | null = null;

    // Public Security Modules
    public vault: VaultManager;
    public audit: AuditManager;
    public security: SecurityManager;

    constructor(private config: NevxConfig) {
        verifyDomainBinding(config.domain);

        // Initialize Security Modules
        this.audit = new AuditManager();
        this.vault = new VaultManager(config.storage);
        this.security = new SecurityManager(this.vault, this.audit);
    }

    /**
     * 1. Generate a challenge for the user to sign.
     * @param address The user's wallet address.
     * @param scope Optional scope string.
     */
    public generateChallenge(address: string, scope: string = 'auth'): ChallengeParams {
        return createChallenge(this.config, address, scope);
    }

    /**
     * 2. Verify the signed challenge and establish a session.
     * @param signedChallenge The challenge signed by the user.
     * @returns The authenticated user info.
     */
    public async signIn(signedChallenge: SignedChallenge): Promise<AuthenticatedUser> {
        try {
            // A. Verify logic
            await verifyChallenge(this.config, signedChallenge);

            // B. Create Session
            this.session = await createSession(this.config, signedChallenge);

            // C. Unlock Vault & Log
            this.vault.setSession(this.session);
            this.audit.log('AUTH_SUCCESS', { address: this.session.address });

            return this.getUser()!;
        } catch (error: any) {
            this.audit.log('AUTH_FAILURE', {
                address: signedChallenge.message.address,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Get the current authenticated user.
     * Returns null if no session or expired.
     */
    public getUser(): AuthenticatedUser | null {
        if (!this.session || !isSessionValid(this.session)) {
            if (this.session) {
                this.audit.log('SESSION_EXPIRED', { address: this.session.address });
                this.signOut();
            }
            return null;
        }

        return {
            address: this.session.address,
            chainId: this.session.chainId,
            expiresAt: parseISO(this.session.expiresAt),
        };
    }

    /**
     * Manually check if currently authenticated.
     */
    public isAuthenticated(): boolean {
        return !!this.getUser();
    }

    /**
     * Destroy the current session (only memory).
     */
    public signOut(): void {
        this.session = null;
        this.vault.setSession(null);
    }

    /**
     * Access the session key for encrypted operations (advanced).
     * @throws AuthError if no active session.
     */
    public getSessionKey(): CryptoKey {
        if (!this.session || !isSessionValid(this.session)) {
            throw new AuthError('No active session.', 'NO_SESSION');
        }
        return this.session.sessionKey;
    }
}
