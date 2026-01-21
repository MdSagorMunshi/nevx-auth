/**
 * @file injected.ts
 * @description Adapter for EIP-1193 compatible injected wallets (MetaMask, etc).
 */

import { AuthError } from '../utils/errors';

// Helper interface for Window with ethereum
interface Window {
    ethereum?: any;
}

/**
 * Checks if an injected provider is available.
 */
export function hasInjectedProvider(): boolean {
    return typeof window !== 'undefined' && !!(window as any).ethereum;
}

/**
 * Connects to the injected wallet and returns the address.
 * @returns The connected address in lowercase.
 */
export async function connectWallet(): Promise<string> {
    if (!hasInjectedProvider()) {
        throw new AuthError('No injected wallet found.', 'NO_PROVIDER');
    }

    const provider = (window as any).ethereum;
    try {
        const accounts = await provider.request({ method: 'eth_requestAccounts' });
        if (!accounts || accounts.length === 0) {
            throw new AuthError('User rejected connection.', 'USER_REJECTED');
        }
        return accounts[0].toLowerCase();
    } catch (error: any) {
        throw new AuthError(`Connection failed: ${error.message}`, 'CONNECTION_FAILED');
    }
}

/**
 * Signs the typed data using the injected wallet.
 * @param address - The address to sign with.
 * @param typedData - The EIP-712 typed data object.
 * @returns The signature hex string.
 */
export async function signTypedData(address: string, typedData: any): Promise<string> {
    if (!hasInjectedProvider()) {
        throw new AuthError('No injected wallet found.', 'NO_PROVIDER');
    }
    const provider = (window as any).ethereum;

    try {
        // EIP-712 signing: eth_signTypedData_v4
        // Params: [address, JSON.stringify(typedData)]
        const signature = await provider.request({
            method: 'eth_signTypedData_v4',
            params: [address, JSON.stringify(typedData)],
        });
        return signature;
    } catch (error: any) {
        throw new AuthError(`Signing failed: ${error.message}`, 'SIGNING_FAILED');
    }
}
