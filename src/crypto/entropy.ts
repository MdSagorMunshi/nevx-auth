/**
 * @file entropy.ts
 * @description Provides cryptographically secure random values using WebCrypto API.
 * 
 * SECURITY:
 * - Uses `crypto.getRandomValues` which provides CSPRNG.
 * - Throws if WebCrypto is not available (e.g. non-secure contexts).
 */

import { AuthError } from '../utils/errors';

/**
 * Generates cryptographically secure random bytes.
 * @param length - The number of bytes to generate.
 * @returns A Uint8Array containing the random bytes.
 * @throws {AuthError} If WebCrypto is not available.
 */
export function getRandomBytes(length: number): Uint8Array {
    if (typeof crypto === 'undefined' || !crypto.getRandomValues) {
        throw new AuthError('WebCrypto API is not available. Ensure you are in a secure context (HTTPS).');
    }
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return array;
}

/**
 * Generates a random nonce string (hex).
 * @param lengthBytes - Number of bytes of entropy (default 32 bytes = 256 bits).
 * @returns Hex string of the nonce.
 */
export function generateNonce(lengthBytes: number = 32): string {
    const bytes = getRandomBytes(lengthBytes);
    return Array.from(bytes)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}
