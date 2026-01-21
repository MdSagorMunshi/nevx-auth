/**
 * @file audit.ts
 * @description Local audit logging for security events.
 */

import { AuditLog, AuditEventType } from '../core/types';
import { getRandomBytes } from '../crypto/entropy';

export class AuditManager {
    private logs: AuditLog[] = [];
    private maxLogs: number = 100;

    /**
     * logs a security event.
     * @param type - The type of event.
     * @param details - Optional details (object).
     */
    log(type: AuditEventType, details?: any) {
        const entry: AuditLog = {
            id: this.generateId(),
            type,
            timestamp: Date.now(),
            details
        };

        this.logs.unshift(entry);

        if (this.logs.length > this.maxLogs) {
            this.logs.pop();
        }

        // Optional: Persist to storage (for now, keep in memory to be "Stateless")
        // If we want persistence, we'd need to use the Vault to encrypt it first.
        console.debug(`[NevxAudit] ${type}`, details);
    }

    /**
     * Returns the current audit logs.
     */
    getLogs(): AuditLog[] {
        return [...this.logs];
    }

    /**
     * Clears all audit logs.
     */
    clear() {
        this.logs = [];
    }

    private generateId(): string {
        const random = getRandomBytes(8);
        return Array.from(random).map(b => b.toString(16).padStart(2, '0')).join('');
    }
}
