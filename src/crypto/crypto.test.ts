import { describe, it, expect } from 'vitest';
import { generateNonce, getRandomBytes } from './entropy';
import { hkdf, importAesKey } from './hkdf';
import { encrypt, decrypt } from './aes';

describe('Crypto/Entropy', () => {
    it('should generate random bytes', () => {
        const bytes = getRandomBytes(32);
        expect(bytes.length).toBe(32);
        expect(bytes.some(b => b !== 0)).toBe(true);
    });

    it('should generate nonce', () => {
        const nonce = generateNonce();
        expect(nonce).toBeDefined();
        expect(nonce.length).toBe(64); // 32 bytes hex
    });
});

describe('Crypto/HKDF & AES', () => {
    it('should derive key, encrypt and decrypt', async () => {
        const ikm = new Uint8Array([1, 2, 3]);
        const salt = new Uint8Array([4, 5, 6]);
        const info = new Uint8Array([7, 8, 9]);

        // HKDF
        const derivedBits = await hkdf(ikm, salt, info);
        expect(derivedBits.byteLength).toBe(32); // 256 bits

        // Import Key
        const key = await importAesKey(derivedBits);

        // AES Encrypt
        const plaintext = 'Hello Nevx';
        const { ciphertext, iv } = await encrypt(key, plaintext);
        expect(ciphertext).toBeDefined();
        expect(iv.length).toBe(12);

        // AES Decrypt
        const decrypted = await decrypt(key, ciphertext, iv);
        const decoded = new TextDecoder().decode(decrypted);
        expect(decoded).toBe(plaintext);
    });
});
