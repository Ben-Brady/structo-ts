import { st } from "../../index.ts";

/**
 * Converts `st.Serializer<bigint>` to `st.Serializer<number>`
 *
 * ---
 *
 * ```ts
 * st.toNumber(st.uBigInt(4))
 * ```
 *
 * `102n` => `102`
 *
 * @group Transforms
 */
export function toNumber(type: st.Serializer<bigint>): st.Serializer<number> {
    return st.encodeAs(type, { encode: BigInt, decode: Number });
}

/**
 * Converts `st.Serializer<bigint>` to `st.Serializer<number>`
 *
 * ---
 *
 * ```ts
 * st.toNumber(st.uBigInt(4))
 * ```
 *
 * `102n` => `102`
 *
 * @group Transforms
 */
export function toBigInt(type: st.Serializer<number>): st.Serializer<bigint> {
    return st.encodeAs(type, { encode: Number, decode: BigInt });
}
