import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        environment: 'happy-dom', // Simulates browser environment for WebCrypto
        include: ['src/**/*.{test,spec}.ts'],
    },
})
