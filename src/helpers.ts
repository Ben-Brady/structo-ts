/**
 * A group of serializer helper functions
 * These are shared functions to help reduce bundle size
 */

export function assertInRange<T extends number | bigint>(value: T, start: T, end: T) {
    if (value < start || value >= end) {
        throw new Error(`${value} out of range ${start}-${end}`);
    }
}

export function assertNonNegative<T extends number | bigint>(value: T) {
    if (value < 0) {
        throw new Error(`${value} is negative`);
    }
}

export function assertInteger(value: number) {
    if (!Number.isInteger(value)) {
        throw new Error(`${value} is not an integer`);
    }
}
