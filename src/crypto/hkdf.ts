/**
 * @file hkdf.ts
 * @description HMAC-based Extract-and-Expand Key Derivation Function (HKDF) using WebCrypto.
 * 
 * COMPLIANCE: RFC 5869
 */

import { AuthError } from '../utils/errors';

/**
 * Derives a key using HKDF-SHA-256.
 * @param ikm - Input Keying Material (e.g., shared secret).
 * @param salt - Salt value (optional but recommended).
 * @param info - Context and application specific information (optional).
 * @param length - Length of output keying material in bits (default 256).
 * @returns CryptoKey for use in AES-GCM or other operations.
 */
export async function hkdf(
    ikm: Uint8Array,
    salt: Uint8Array,
    info: Uint8Array,
    length: number = 256
): Promise<ArrayBuffer> {
    if (typeof crypto === 'undefined' || !crypto.subtle) {
        throw new AuthError('WebCrypto Secure Context required for HKDF.');
    }

    // 1. Import IKM as a key
    const keyMaterial = await crypto.subtle.importKey(
        'raw',
        ikm as any,
        { name: 'HKDF' },
        false,
        ['deriveBits']
    );

    // 2. Derive bits
    const derivedBits = await crypto.subtle.deriveBits(
        {
            name: 'HKDF',
            hash: 'SHA-256',
            salt: salt as any,
            info: info as any,
        },
        keyMaterial,
        length
    );

    return derivedBits;
}

/**
 * Imports a raw key for use with AES-GCM.
 */
export async function importAesKey(rawKey: ArrayBuffer): Promise<CryptoKey> {
    return crypto.subtle.importKey(
        "raw",
        rawKey,
        "AES-GCM",
        true,
        ["encrypt", "decrypt"]
    );
}
