/**
 * @file types.ts
 * @description Core types and interfaces for Nevx Auth.
 */

/**
 * Configuration options for the Nevx Auth SDK.
 */
export interface NevxConfig {
    /** The domain that the auth is bound to (e.g. 'app.nevx.org') */
    domain: string;
    /** The chain ID to expect (e.g. 1 for Mainnet) */
    chainId: number;
    /** How long a challenge is valid for in seconds (default: 300) */
    challengeTTL?: number;
    /** How long a session is valid for in seconds (default: 3600) */
    sessionTTL?: number;
    /** Optional storage interface for persisting encrypted sessions */
    storage?: Storage;
}

/**
 * The structure of the challenge message to be signed.
 * Adheres to EIP-712 (or EIP-191 text).
 */
export interface ChallengeParams {
    domain: string;
    address: string;
    chainId: number;
    nonce: string;
    issuedAt: string; // ISO-8601
    expirationTime: string; // ISO-8601
    scope: string; // e.g. "auth"
}

/**
 * A challenge that has been signed by the user.
 */
export interface SignedChallenge {
    message: ChallengeParams;
    signature: string; // Hex string
}

/**
 * An authenticated session.
 */
export interface Session {
    address: string;
    chainId: number;
    scope: string;
    sessionKey: CryptoKey; // Ephemeral session key derived from signature/challenge
    expiresAt: string; // ISO-8601
}


/**
 * User object returned to the application.
 */
export interface AuthenticatedUser {
    address: string;
    chainId: number;
    expiresAt: Date;
}

/**
 * Vault Item stored in encrypted format.
 */
export interface VaultItem {
    id: string;
    encryptedValue: string; // Base64 ciphertext
    iv: string; // Base64 IV
    createdAt: number;
}

/**
 * Audit Log types.
 */
export type AuditEventType = 'AUTH_SUCCESS' | 'AUTH_FAILURE' | 'VAULT_ACCESS' | 'PANIC_TRIGGERED' | 'SESSION_EXPIRED';

/**
 * Audit Log entry.
 */
export interface AuditLog {
    id: string;
    type: AuditEventType;
    timestamp: number;
    details?: any;
}
