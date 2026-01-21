/**
 * @file challenge.ts
 * @description Logic for generating cryptographically secure challenges.
 */

import { generateNonce } from '../crypto/entropy';
import { nowISO, addSeconds } from '../utils/time';
import { ChallengeParams, NevxConfig } from './types';

/**
 * Generates a standard EIP-712 challenge object.
 * @param config - The SDK configuration.
 * @param address - The wallet address attempting to authenticate.
 * @param scope - The scope of the authentication (default: 'auth').
 * @returns ChallengeParams object.
 */
export function createChallenge(
    config: NevxConfig,
    address: string,
    scope: string = 'auth'
): ChallengeParams {
    const nonce = generateNonce(32); // 256-bit entropy
    const now = nowISO();
    const ttl = config.challengeTTL || 300; // Default 5 minutes
    const expirationTime = addSeconds(new Date(now), ttl);

    return {
        domain: config.domain,
        address: address.toLowerCase(),
        chainId: config.chainId,
        nonce,
        issuedAt: now,
        expirationTime,
        scope,
    };
}

/**
 * EIP-712 Domain Separator definition.
 */
export const EIP712_DOMAIN = [
    { name: 'name', type: 'string' },
    { name: 'version', type: 'string' },
    { name: 'chainId', type: 'uint256' },
    { name: 'verifyingContract', type: 'address' },
    // Note: For a headerless/contractless auth, verifyingContract might be 0x0 or omitted.
    // However, often 'domain' name string is used for binding. 
    // Let's use a standard minimal definition often used in off-chain auth.
];

// Actually, for off-chain auth without a contract, standard is usually:
// name, version, chainId.
// Let's define the Types for the TypedData signing.

export const AUTH_TYPE = {
    NevxAuth: [
        { name: 'domain', type: 'string' },
        { name: 'address', type: 'address' },
        { name: 'chainId', type: 'uint256' },
        { name: 'nonce', type: 'string' },
        { name: 'issuedAt', type: 'string' },
        { name: 'expirationTime', type: 'string' },
        { name: 'scope', type: 'string' },
    ],
};

/**
 * Returns the EIP-712 typed data structure for signing.
 * @param challenge The challenge parameters.
 * @returns The object to pass to eth_signTypedData_v4.
 */
export function getTypedData(challenge: ChallengeParams) {
    const types = {
        EIP712Domain: [
            { name: 'name', type: 'string' },
            { name: 'version', type: 'string' },
            { name: 'chainId', type: 'uint256' },
        ],
        ...AUTH_TYPE,
    };

    return {
        domain: {
            name: 'NevxAuth',
            version: '1',
            chainId: challenge.chainId,
        },
        types,
        primaryType: 'NevxAuth',
        message: challenge,
    };
}
