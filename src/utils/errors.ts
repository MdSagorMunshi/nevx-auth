/**
 * @file errors.ts
 * @description Custom error types for the Nevx Auth SDK.
 */

export class AuthError extends Error {
    constructor(message: string, public code?: string) {
        super(message);
        this.name = 'AuthError';
    }
}
