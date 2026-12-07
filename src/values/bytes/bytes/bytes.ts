import { st } from "../../../index.ts";

/**
 * `st.bytes(st.u32())`, a dynamic amount of bytes prefixed with it's length
 *
 * This is very similar to a string, except the contents are not decoded
 *
 * `readBehaviour` describes how to retrive the data:
 * - `copy` **(default)** returns a `UInt8Array` with a newly allocated ArrayBuffer
 * - `reference` returns a `UInt8Array` referencing the original buffer
 *
 * `"reference"` can reduce prevent a new allocation, however it hs some considerations:
 *  - be careful not to call `.transfer` on the original
 * buffer, as this will break the reference.
 * - the `.buffer` attribute will still reference the input buffer, so will have
 * different behaviour to `"copy"`
 * - It prevents the original buffer being garbage collected, so it can actually increase memory usage.
 *
 * Because of the complexitiies of using `"reference"`, `"copy"` is the default.
 *
 * ---
 *
 * ```ts
 * const File = st.object({
 *     name: st.string(st.u32()),
 *     contents: st.bytes(st.u32()),
 *     contents: st.bytes(st.u32(), "reference"),
 * })
 * ```
 *
 * @group String / Bytes
 */
export function bytes(
    length: st.Serializer<number>,
    readBehaviour: "copy" | "reference" = "copy",
): st.Serializer<Uint8Array> {
    return {
        estimateSize: (value) => st.estimateSize(length, value.byteLength) + value.byteLength,
        write: (ctx, value) => {
            length.write(ctx, value.byteLength);

            ctx.reserve(value.byteLength);
            ctx.bytes.set(value, ctx.offset);
            ctx.offset += value.byteLength;
        },
        read: (ctx) => {
            const size = length.read(ctx);
            st.helpers.assertHasRemainingSpace(ctx, size);

            const value =
                readBehaviour === "copy"
                    ? ctx.bytes.slice(ctx.offset, ctx.offset + size)
                    : ctx.bytes.subarray(ctx.offset, ctx.offset + size);
            ctx.offset += size;
            return value;
        },
    };
}
