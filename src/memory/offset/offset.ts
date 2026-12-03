import type { st } from "../../index.ts";

/**
 * Read & write the actual data offset from the current position
 *
 * Generally this should be avoided, but is useful when
 * creating serailizers for existing specifications
 *
 * ---
 *
 * ```ts
 * const Object = st.object({
 *  length: st.padding(4),
 *  type: st.u8(),
 *  contents: st.bytes(
 *      st.offset(st.u32(), "relative", -5) // read/write the length to 5 bytes before
 *  ))
 * })
 * ```
 *
 * @param behaviour
 *
 * where to offset from the current position or the start of the ArrayBuffer
 *
 * Note: absolute does not work with the offset specified from `st.read`,
 * it will use the absolute position of the array buffer
 *
 *
 * @param offset The offset to read from, can be negative if using "relative"
 *
 * @group Memory
 */
export function offset<TIn, TOut = TIn>(
    type: st.Serializer<TIn, TOut>,
    behaviour: "relative" | "absolute",
    offset: st.Serializer<number> | number,
): st.Serializer<TIn, TOut> {
    return {
        size: type.size,
        estimateSize: type.estimateSize,
        read: (ctx) => {
            let start = ctx.offset;

            const offsetValue = typeof offset === "number" ? offset : offset.read(ctx);
            ctx.offset = behaviour === "absolute" ? offsetValue : ctx.offset + offsetValue;

            const value = type.read(ctx);
            ctx.offset = start;
            return value;
        },
        write: (ctx, value) => {
            let start = ctx.offset;

            const offsetValue = typeof offset === "number" ? offset : offset.read(ctx);
            ctx.offset = behaviour === "absolute" ? offsetValue : ctx.offset + offsetValue;

            type.write(ctx, value);
            ctx.offset = start;
        },
    };
}
