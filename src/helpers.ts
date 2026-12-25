/**
 * Throws an error with an appropriate error message if less than zero.
 *
 * - Inclusive for upper bound
 * - Exclusive for lower bound
 *
 * ---
 *
 * ```ts
 * ts.helpers.assertInRange(value, 0, 2**8)
 * ts.helpers.assertInRange(value, 0n, 2n ** 8n)
 * ```
 *
 * `Error: 15234234 is outisde range of 0-255`
 */
export function assertInRange<T extends number | bigint>(value: T, start: T, end: T) {
    if (value < start || value >= end) {
        error(`${value} is outside range of ${start}-${end}`);
    }
}

/**
 * Throws an error with an appropriate error message if less than zero.
 *
 * ---
 *
 * ```ts
 * ts.helpers.assertNonNegative(value)
 * ```
 *
 * `Error: -4.3 is not an integer`
 */
export function assertNonNegative<T extends number | bigint>(value: T) {
    if (value < 0) {
        error(`${value} is negative`);
    }
}

/**
 * Throws an error with an appropriate error message if value is not of certain type
 *
 * ---
 *
 * ```ts
 * ts.helpers.assertIsType(value, "boolean")
 * ```
 *
 * `Error: 1 was of type number, expected boolean
 */
export function assertIsType(
    value: any,
    type:
        | "string"
        | "number"
        | "bigint"
        | "boolean"
        | "symbol"
        | "undefined"
        | "object"
        | "function",
) {
    if (typeof value != type) {
        error(`${value} was of type "${typeof value}", expected "${type}"`);
    }
}

/**
 * Throws an error with an appropriate error message if value is not of certain type
 *
 * ---
 *
 * ```ts
 * ts.helpers.assertIsType(value, "boolean")
 * ```
 *
 * `Error: 1 was of type number, expected boolean
 */
export function assertIsEqual(actual: any, expected: any) {
    if (expected != actual) {
        error(`value was not ${expected}, got ${actual}`);
    }
}

/**
 * Throws an error with an appropriate error message if `number.isInteger` is false.
 *
 * ---
 *
 * ```ts
 * ts.helpers.assertInteger(value)
 * ```
 *
 * `Error: 1.3 is not an integer`
 */
export function assertInteger(value: number) {
    if (!Number.isInteger(value)) {
        error(`${value} is not an integer`);
    }
}

/**
 * Throws an error with an appropriate error message if the value is undefined
 *
 * ---
 *
 * ```ts
 * ts.helpers.assertSupported(Uint8Array.toHex, "Uint8Array.toHex/fromHex")
 * ```
 *
 * `Error: Your client does not support Uint8Array.fromHex/toHex`
 */
export function assertSupported(value: any, name: string) {
    if (!value) {
        error(`Your client does not support ${name}`);
    }
}

export class StructoError extends Error {
    name = "StructoError";
}

export function error(msg: string): never {
    throw new StructoError(msg);
}
