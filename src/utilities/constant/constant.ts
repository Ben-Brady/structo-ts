import type { st } from "../../index.ts";

/**
 * A zero sized type that ignores writes and always returns the passed in value.
 *
 * ---
 * ```ts
 * st.constant(null)
 * st.constant("My Constant")
 * st.constant(Infinity)
 *
 * st.taggedUnion(st.u8(), {
 *     0: st.constant(null),
 *     1: st.u8(),
 * })
 * ```
 */
export const constant = <const T>(value: T): st.Serializer<T> => ({
    size: 0,
    read: () => value,
    write() {},
});
