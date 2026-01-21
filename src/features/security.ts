/**
 * @file security.ts
 * @description High-level security controls, including Panic Protocol.
 */

import { VaultManager } from './vault';
import { AuditManager } from './audit';
import { Session } from '../core/types';

export class SecurityManager {
    private vault: VaultManager;
    private audit: AuditManager;
    private onPanic?: () => void;

    constructor(vault: VaultManager, audit: AuditManager) {
        this.vault = vault;
        this.audit = audit;
    }

    /**
     * Sets a callback to be executed during a panic.
     * Useful for UI updates (e.g., redirecting to login).
     */
    onPanicTriggered(callback: () => void) {
        this.onPanic = callback;
    }

    /**
     * PANIC PROTOCOL
     * Instantly wipes all sensitive data, clears session, and destroys vault access.
     */
    panic() {
        this.audit.log('PANIC_TRIGGERED', { reason: 'User initiated' });

        // 1. Clear Vault
        this.vault.clear();

        // 2. Clear Audit Logs
        this.audit.clear();

        // 3. Clear Storage explicitly (in case there are leftovers)
        localStorage.clear();
        sessionStorage.clear();

        // 4. Force reload or callback
        if (this.onPanic) {
            this.onPanic();
        } else {
            window.location.href = 'about:blank'; // Nuclear option
        }
    }

    /**
     * Checks if the environment looks superficially compromised.
     * (Basic checks only - client-side checks are never fully trustworthy).
     */
    isCompromised(): boolean {
        // Example: Check if we are in an iframe (clickjacking risk)
        if (window.self !== window.top) {
            return true;
        }
        return false;
    }
}
