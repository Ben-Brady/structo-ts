import type { st } from "../../index.ts";

/**
 * This is a special type that errors when you to try use it,
 * designed for removed values in specifications
 *
 * ---
 *
 * ```ts
 * st.never()
 * st.never("Strings removed in 1.2.0") // with error message
 *
 * st.taggedUnion(UnionTag, {
 *     0: st.string(st.u32()),
 *     1: st.never(),
 *     2: st.never("String types aren't supported"),
 *
 * })
 * ```
 *
 * @group Utilities
 */
export const never = (msg?: string): st.Serializer<unknown> => ({
    size: 0,
    read: () => {
        throw new Error(msg ?? "This value should never be encountered");
    },
    write: () => {
        throw new Error(msg ?? "This value should never be encountered");
    },
});
