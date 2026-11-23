import { st } from "../../index.ts";

/**
 * Converts a number into a Date
 *
 * ---
 *
 * ```ts
 * st.asDate(st.u64())
 * ```
 *
 * `1784070000` => `Date("7/15/2026")`
 *
 * @group Transforms
 */
export function asDate(type: st.Serializer<number>): st.Serializer<Date> {
    return st.encodeAs(type, {
        decode: (v) => new Date(v),
        encode: (v) => v.getTime(),
    });
}
