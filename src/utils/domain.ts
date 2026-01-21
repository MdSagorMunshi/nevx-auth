/**
 * @file domain.ts
 * @description Domain binding validation.
 */

import { AuthError } from './errors';

/**
 * Verifies that the current window location matches the expected domain.
 * Throws if mismatch.
 */
export function verifyDomainBinding(expectedDomain: string): void {
    // If running in a non-browser environment (e.g. tests), skip or warn.
    if (typeof window === 'undefined' || typeof window.location === 'undefined') {
        return; // Or throw depending on strictness requirements for Node.js usage
    }

    const currentHost = window.location.hostname;

    // Strict matching
    if (currentHost !== expectedDomain) {
        throw new AuthError(
            `Domain mismatch: Expected '${expectedDomain}', got '${currentHost}'. This could be a phishing attempt.`,
            'DOMAIN_MISMATCH'
        );
    }
}
