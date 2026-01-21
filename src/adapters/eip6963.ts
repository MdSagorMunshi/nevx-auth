/**
 * @file eip6963.ts
 * @description EIP-6963 Multi Injected Provider Discovery.
 * Allows support for multiple wallets (MetaMask, Trust, Coinbase, etc.) simultaneously.
 */

// --- Types ---

export interface EIP6963ProviderInfo {
    uuid: string;
    name: string;
    icon: string;
    rdns: string;
}

export interface EIP1193Provider {
    request(args: { method: string; params?: any[] }): Promise<any>;
    on(eventName: string, listener: (...args: any[]) => void): void;
    removeListener(eventName: string, listener: (...args: any[]) => void): void;
}

export interface EIP6963ProviderDetail {
    info: EIP6963ProviderInfo;
    provider: EIP1193Provider;
}

export interface EIP6963AnnounceProviderEvent extends CustomEvent {
    detail: EIP6963ProviderDetail;
}

// --- Logic ---

/**
 * Validates if the event is a valid EIP-6963 announce event.
 */
function isEIP6963AnnounceProviderEvent(
    event: any
): event is EIP6963AnnounceProviderEvent {
    return (
        event &&
        event.type === 'eip6963:announceProvider' &&
        event.detail &&
        event.detail.info &&
        event.detail.provider
    );
}

/**
 * Class to manage EIP-6963 wallet discovery.
 */
export class WalletDiscovery {
    private providers: Map<string, EIP6963ProviderDetail> = new Map();
    private listeners: Set<(providers: EIP6963ProviderDetail[]) => void> = new Set();

    constructor() {
        if (typeof window !== 'undefined') {
            window.addEventListener(
                'eip6963:announceProvider',
                (event: any) => this.handleAnnounce(event)
            );
            // Request providers immediately just in case
            this.requestProviders();
        }
    }

    /**
     * Broadcasts a request for providers to announce themselves.
     */
    public requestProviders(): void {
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('eip6963:requestProvider'));
        }
    }

    /**
     * Subscribes to provider updates.
     * @returns Cleanup function to unsubscribe.
     */
    public subscribe(callback: (providers: EIP6963ProviderDetail[]) => void): () => void {
        this.listeners.add(callback);
        // Emit current state immediately
        callback(this.getProviders());

        return () => {
            this.listeners.delete(callback);
        };
    }

    /**
     * Returns the current list of detected providers.
     */
    public getProviders(): EIP6963ProviderDetail[] {
        return Array.from(this.providers.values());
    }

    private handleAnnounce(event: EIP6963AnnounceProviderEvent): void {
        if (!isEIP6963AnnounceProviderEvent(event)) return;

        const { detail } = event;
        const { uuid } = detail.info;

        // Add or update
        this.providers.set(uuid, detail);

        // Notify listeners
        this.notify();
    }

    private notify(): void {
        const list = this.getProviders();
        this.listeners.forEach((listener) => listener(list));
    }
}

// Singleton instance for default usage
export const walletDiscovery = new WalletDiscovery();
