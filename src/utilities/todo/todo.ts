import type { st } from "../../index.ts";

/**
 * This is a special type that errors when you to try use it,
 * useful for writing out types that you haven't finished yet.
 *
 * ---
 *
 * ```ts
 * st.todo()
 *
 * st.taggedUnion(UnionTag, {
 *     0: st.string(st.u32()),
 *     1: st.todo(),
 *
 * })
 * ```
 *
 * @group Utilities
 */
export const todo = <T = any>(msg?: string): st.Serializer<T> => ({
    size: 0,
    read: () => {
        throw new Error(`TODO: ${msg ?? "Type not implemented"}`);
    },
    write: () => {
        throw new Error(`TODO: ${msg ?? "Type not implemented"}`);
    },
});
