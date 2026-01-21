/**
 * @file time.ts
 * @description Time utility functions.
 */

/**
 * Returns the current ISO-8601 timestamp.
 */
export function nowISO(): string {
    return new Date().toISOString();
}

/**
 * Adds seconds to a date and returns ISO string.
 */
export function addSeconds(date: Date, seconds: number): string {
    return new Date(date.getTime() + seconds * 1000).toISOString();
}

/**
 * Checks if a timestamp is expired.
 * @param expirationTime ISO string
 * @returns true if expired
 */
export function isExpired(expirationTime: string): boolean {
    return new Date() > new Date(expirationTime);
}

/**
 * Parses an ISO string safely.
 */
export function parseISO(timestamp: string): Date {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) {
        throw new Error(`Invalid timestamp: ${timestamp}`);
    }
    return date;
}
