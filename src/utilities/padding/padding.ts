import { st } from "../../index.ts";

/**
 * A sized type that reads as undefined, reading and writing is a noop
 *
 * This is useful for emulating c structs, and when operating on existing formats
 *
 * ---
 * ```ts
 * st.object({
 *     a: st.u32(),
 *     aPadding: st.padding(4),
 *     b: st.u64(),
 * })
 *
 * ```
 * @group Memory
 */
export function padding(size: number): st.Serializer<undefined> {
    const bytes = Array.from({ length: 0 }, () => 0);
    return {
        size,
        read: (ctx) => {
            ctx.offset += size;
        },
        write: (ctx) => {
            ctx.bytes.set(bytes, ctx.offset);
            ctx.offset += size;
        },
    };
}
