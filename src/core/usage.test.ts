import { describe, it, expect } from 'vitest';
import { createChallenge } from './challenge';
import { verifyChallenge } from './verify';
import { NevxConfig, SignedChallenge } from './types';
import { AuthError } from '../utils/errors';
import { createWalletClient, http, toHex } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';

// Mock Config
const config: NevxConfig = {
    domain: 'localhost',
    chainId: 1,
};

describe('Core/Challenge', () => {
    it('should create valid challenge', () => {
        const challenge = createChallenge(config, '0x123');
        expect(challenge.domain).toBe('localhost');
        expect(challenge.address).toBe('0x123');
        expect(challenge.chainId).toBe(1);
        expect(challenge.nonce).toBeDefined();
        expect(challenge.issuedAt).toBeDefined();
        expect(challenge.expirationTime).toBeDefined();
    });
});


// Note: Testing verifyChallenge properly requires a valid signature.
// We can use viem's privateKeyToAccount to sign for testing.
describe('Core/Verify', () => {
    it('should verify a valid signature', async () => {
        // 1. Setup Wallet (Test Private Key)
        const pk = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'; // standard foundry test key
        const account = privateKeyToAccount(pk);
        const client = createWalletClient({
            account,
            chain: mainnet,
            transport: http()
        });

        // 2. Create Challenge
        const challenge = createChallenge(config, account.address);

        // 3. Sign Challenge
        const signature = await client.signTypedData({
            domain: {
                name: 'NevxAuth',
                version: '1',
                chainId: challenge.chainId,
            },
            types: {
                NevxAuth: [
                    { name: 'domain', type: 'string' },
                    { name: 'address', type: 'address' },
                    { name: 'chainId', type: 'uint256' },
                    { name: 'nonce', type: 'string' },
                    { name: 'issuedAt', type: 'string' },
                    { name: 'expirationTime', type: 'string' },
                    { name: 'scope', type: 'string' },
                ],
            },
            primaryType: 'NevxAuth',
            message: challenge,
        });

        // 4. Verify
        const signedChallenge: SignedChallenge = {
            message: challenge,
            signature: signature
        };

        const valid = await verifyChallenge(config, signedChallenge);
        expect(valid).toBe(true);
    });

    it('should reject invalid signature', async () => {
        const challenge = createChallenge(config, '0x123');
        const signedChallenge: SignedChallenge = {
            message: challenge,
            signature: '0x1234567890' // Invalid sig
        };

        await expect(verifyChallenge(config, signedChallenge)).rejects.toThrow(AuthError);
    });

    it('should reject expired challenge', async () => {
        const challenge = createChallenge({ ...config, challengeTTL: -100 }, '0x123'); // Expired
        // Signature doesn't matter as expiry check is first
        const signedChallenge: SignedChallenge = {
            message: challenge,
            signature: '0x'
        };
        await expect(verifyChallenge(config, signedChallenge)).rejects.toThrow('expired');
    });
});
