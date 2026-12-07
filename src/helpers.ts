import type { ReaderContext } from "./types.ts";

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
        throw new Error(`${value} is outside range of ${start}-${end}`);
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
        throw new Error(`${value} is negative`);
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
        throw new Error(`${value} was of type "${typeof value}", expected "${type}"`);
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
        throw new Error(`${value} is not an integer`);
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
        throw new Error(`Your client does not support ${name}`);
    }
}

/**
 * Throws an error with an appropriate error message if there is not `size` after the current offset
 *
 * ---
 *
 * ```ts
 * ts.helpers.assertHasRemainingSpace(ctx, 10)
 * ```
 *
 * `Error: Tried to read 10 bytes with 5 bytes left`
 */
export function assertHasRemainingSpace(ctx: ReaderContext, size: number) {
    const remaining = ctx.bytes.byteLength - ctx.offset;
    if (remaining < size) {
        throw new Error(`Tried to read ${size} bytes with ${remaining} bytes left`);
    }
}
