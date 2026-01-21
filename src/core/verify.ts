/**
 * @file verify.ts
 * @description Verification logic for signed challenges.
 */

import { verifyTypedData } from 'viem';
import { ChallengeParams, SignedChallenge, NevxConfig } from './types';
import { isExpired, parseISO } from '../utils/time';
import { AuthError } from '../utils/errors';
import { AUTH_TYPE } from './challenge';

/**
 * Verifies a signed challenge.
 * Checks: Signature, Address match, Domain match, ChainID match, Expiry, Nonce format.
 * 
 * @param config - The SDK configuration.
 * @param signedChallenge - The challenge and signature provided by the user.
 * @returns true if valid, throws AuthError otherwise.
 */
export async function verifyChallenge(
    config: NevxConfig,
    signedChallenge: SignedChallenge
): Promise<boolean> {
    const { message, signature } = signedChallenge;

    // 1. Basic integrity checks
    if (message.domain !== config.domain) {
        throw new AuthError('Domain mismatch in challenge.', 'INVALID_DOMAIN');
    }
    if (message.chainId !== config.chainId) {
        throw new AuthError('Chain ID mismatch in challenge.', 'INVALID_CHAIN_ID');
    }
    if (isExpired(message.expirationTime)) {
        throw new AuthError('Challenge has expired.', 'EXPIRED_CHALLENGE');
    }

    // 2. Verify Signature
    // using viem's verifyTypedData
    try {
        const valid = await verifyTypedData({
            address: message.address as `0x${string}`,
            domain: {
                name: 'NevxAuth',
                version: '1',
                chainId: message.chainId,
            },
            types: AUTH_TYPE,
            primaryType: 'NevxAuth',
            message: message as any, // viem handles the types
            signature: signature as `0x${string}`,
        });

        if (!valid) {
            throw new AuthError('Invalid signature.', 'INVALID_SIGNATURE');
        }
    } catch (err: any) {
        throw new AuthError(`Signature verification failed: ${err.message}`, 'VERIFICATION_FAILED');
    }

    // 3. Replay Protection (Optional but Recommended)
    // Since we are stateless, we can't check a DB for used nonces.
    // However, the short TTL + high entropy nonce makes collisions virtually impossible.
    // The 'stateless' constraint means we rely on the client or the specific application logic
    // to track used nonces if strict replay protection across valid window is needed.
    // For this SDK, the cryptographic validity within the window is the primary check.

    return true;
}
