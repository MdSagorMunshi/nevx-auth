/**
 * @file aes.ts
 * @description AES-256-GCM symmetric encryption/decryption using WebCrypto.
 * 
 * ALGORITHM: AES-GCM
 * KEY LENGTH: 256 bits
 * IV LENGTH: 96 bits (12 bytes) - standard recommended size
 */

import { AuthError } from '../utils/errors';
import { getRandomBytes } from './entropy';

const ALGORITHM = 'AES-GCM';
const IV_LENGTH = 12; // 96 bits

/**
 * Encrypts data using AES-256-GCM.
 * @param key - The CryptoKey to use for encryption (must be AES-GCM compatible).
 * @param data - The data to encrypt (string or Uint8Array).
 * @param iv - Optional initialization vector. If not provided, a random one is generated.
 * @returns Object containing the encrypted ciphertext and the IV used.
 */
export async function encrypt(
    key: CryptoKey,
    data: string | Uint8Array,
    iv?: Uint8Array
): Promise<{ ciphertext: Uint8Array; iv: Uint8Array }> {
    if (typeof crypto === 'undefined' || !crypto.subtle) {
        throw new AuthError('WebCrypto Secure Context required for AES encryption.');
    }

    const encodedData = typeof data === 'string'
        ? new TextEncoder().encode(data)
        : data;

    const validIv = iv || getRandomBytes(IV_LENGTH);

    const ciphertextBuffer = await crypto.subtle.encrypt(
        {
            name: ALGORITHM,
            iv: validIv as any,
        },
        key,
        encodedData as any
    );

    return {
        ciphertext: new Uint8Array(ciphertextBuffer),
        iv: validIv,
    };
}

/**
 * Decrypts data using AES-256-GCM.
 * @param key - The CryptoKey to use for decryption.
 * @param ciphertext - The encrypted data.
 * @param iv - The initialization vector used during encryption.
 * @returns The decrypted data as Uint8Array.
 */
export async function decrypt(
    key: CryptoKey,
    ciphertext: Uint8Array,
    iv: Uint8Array
): Promise<Uint8Array> {
    if (typeof crypto === 'undefined' || !crypto.subtle) {
        throw new AuthError('WebCrypto Secure Context required for AES decryption.');
    }

    try {
        const plaintextBuffer = await crypto.subtle.decrypt(
            {
                name: ALGORITHM,
                iv: iv as any,
            },
            key,
            ciphertext as any
        );

        return new Uint8Array(plaintextBuffer);
    } catch (e) {
        throw new AuthError('Decryption failed. Invalid key or data integrity check failed.');
    }
}
