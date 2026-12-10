import { st } from "../../../index.ts";

/**
 * 64bit unsigned interger, read into as a `BigInt`
 *
 * `little` endian by default
 *
 * ---
 *
 * ```ts
 * const Id = st.u64BigInt()
 * const Size = st.u64BigInt("big")
 * ```
 *
 * @group Number
 */
export function u64BigInt(endian: "little" | "big" = "little"): st.Serializer<bigint> {
    return {
        size: 8,
        write: (ctx, value) => {
            st.helpers.assertInRange(value, 0n, 2n ** 64n);

            ctx.reserve(8);
            ctx.view.setBigUint64(ctx.offset, value, endian === "little");
            ctx.offset += 8;
        },
        read: (ctx) => {
            const value = ctx.view.getBigUint64(ctx.offset, endian === "little");
            ctx.offset += 8;
            return value;
        },
    };
}
/**
 * 64bit signed interger, read into a bigints
 *
 * `little` endian by default
 *
 * ---
 *
 * ```ts
 * const Id = st.s64BigInt()
 * const Size = st.s64BigInt("big")
 * ```
 *
 * @group Number
 */
export function s64BigInt(endian: "little" | "big" = "little"): st.Serializer<bigint> {
    return {
        size: 8,
        write: (ctx, value) => {
            st.helpers.assertInRange(value, -(2n ** 63n), 2n ** 63n);

            ctx.reserve(8);
            ctx.view.setBigInt64(ctx.offset, BigInt(value), endian === "little");
            ctx.offset += 8;
        },
        read: (ctx) => {
            const value = ctx.view.getBigInt64(ctx.offset, endian === "little");
            ctx.offset += 8;
            return value;
        },
    };
}
