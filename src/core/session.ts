/**
 * @file session.ts
 * @description Stateless session management and key derivation.
 */

import { SignedChallenge, Session, NevxConfig } from './types';
import { hkdf, importAesKey } from '../crypto/hkdf';
import { addSeconds, isExpired } from '../utils/time';
import { AuthError } from '../utils/errors';

/**
 * Creates a new session from a verified challenge.
 * Derives a session key from the signature using HKDF.
 * 
 * @param config - The SDK configuration.
 * @param signedChallenge - The verified signed challenge.
 * @returns A new Session object.
 */
export async function createSession(
    config: NevxConfig,
    signedChallenge: SignedChallenge
): Promise<Session> {
    const { message, signature } = signedChallenge;

    // 1. Derive Session Key from Signature
    // Input Keying Material (IKM) = Signature (raw bytes)
    // Salt = nonce
    // Info = "NevxAuth Session Key"

    // Convert hex signature to Uint8Array
    const sigBytes = new Uint8Array(
        signature.slice(2).match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16))
    );

    const nonceBytes = new Uint8Array(
        new TextEncoder().encode(message.nonce)
    );

    const infoBytes = new TextEncoder().encode('NevxAuth Session Key');

    // Derive 256 bits (32 bytes) for AES-256
    const keyBits = await hkdf(sigBytes, nonceBytes, infoBytes, 256);

    // Import as CryptoKey
    const sessionKey = await importAesKey(keyBits);

    // 2. Set Expiry
    const sessionTTL = config.sessionTTL || 3600; // Default 1 hour
    const expiresAt = addSeconds(new Date(), sessionTTL);

    return {
        address: message.address,
        chainId: message.chainId,
        scope: message.scope,
        sessionKey,
        expiresAt,
    };
}

/**
 * Validates if a session is active and not expired.
 * @param session The session to check.
 * @returns true if valid.
 */
export function isSessionValid(session: Session): boolean {
    if (!session) return false;
    return !isExpired(session.expiresAt);
}
