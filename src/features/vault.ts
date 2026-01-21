/**
 * @file vault.ts
 * @description Encrypted client-side storage for sensitive data.
 */

import { encrypt, decrypt } from '../crypto/aes';
import { Session } from '../core/types';
import { AuthError } from '../utils/errors';
import { getRandomBytes } from '../crypto/entropy';

export class VaultManager {
    private session: Session | null = null;
    private storage: Storage;
    private prefix: string = 'nvx_vault_';

    constructor(storage: Storage = localStorage) {
        this.storage = storage;
    }

    /**
     * Sets the active session to use for encryption/decryption.
     * @param session - The active authenticated session.
     */
    setSession(session: Session | null) {
        this.session = session;
    }

    /**
     * Encrypts and stores a value in the vault.
     * @param key - The key to identify the item.
     * @param value - The string value to encrypt.
     */
    async setItem(key: string, value: string): Promise<void> {
        if (!this.session) {
            throw new AuthError('Vault is locked. No active session.', 'VAULT_LOCKED');
        }

        const { ciphertext, iv } = await encrypt(this.session.sessionKey, value);

        // Convert to Base64 for storage
        const cipherBase64 = this.arrayBufferToBase64(ciphertext);
        const ivBase64 = this.arrayBufferToBase64(iv);

        const data = JSON.stringify({
            c: cipherBase64,
            iv: ivBase64,
            t: Date.now()
        });

        this.storage.setItem(this.prefix + key, data);
    }

    /**
     * Retrieves and decrypts a value from the vault.
     * @param key - The key of the item to retrieve.
     * @returns The decrypted string value, or null if not found.
     */
    async getItem(key: string): Promise<string | null> {
        if (!this.session) {
            throw new AuthError('Vault is locked. No active session.', 'VAULT_LOCKED');
        }

        const raw = this.storage.getItem(this.prefix + key);
        if (!raw) return null;

        try {
            const data = JSON.parse(raw);
            const ciphertext = this.base64ToArrayBuffer(data.c);
            const iv = this.base64ToArrayBuffer(data.iv);

            const decrypted = await decrypt(this.session.sessionKey, ciphertext, iv);
            return new TextDecoder().decode(decrypted);
        } catch (e) {
            throw new AuthError('Failed to decrypt vault item. Integrity check failed.', 'VAULT_CORRUPT');
        }
    }

    /**
     * Removes an item from the vault.
     * @param key - The key of the item to remove.
     */
    removeItem(key: string): void {
        this.storage.removeItem(this.prefix + key);
    }

    /**
     * Clears all vault items.
     */
    clear(): void {
        const keys = Object.keys(this.storage);
        for (const key of keys) {
            if (key.startsWith(this.prefix)) {
                this.storage.removeItem(key);
            }
        }
    }

    // --- Helpers ---

    private arrayBufferToBase64(buffer: Uint8Array): string {
        let binary = '';
        const len = buffer.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(buffer[i]);
        }
        return btoa(binary);
    }

    private base64ToArrayBuffer(base64: string): Uint8Array {
        const binary_string = atob(base64);
        const len = binary_string.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary_string.charCodeAt(i);
        }
        return bytes;
    }
}
