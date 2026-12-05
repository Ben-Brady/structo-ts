import { st } from "../../index.ts";

/**
 *
 * Reads bytes type and then trys to interpret them as the target type
 *
 * Returns a Uint8Array if the data fails to parse, either by over-run or exception.
 *
 * ---
 *
 * ```ts
 * const Chunk = st.asType(st.bytes(st.u32()), st.object({
 *     type: st.u32(),
 *     id: st.u16(),
 *     ...
 * }))
 * ```
 *
 */
export function asFallibleType<TIn, TOut>(
    bytes: st.Serializer<Uint8Array>,
    type: st.Serializer<TIn, TOut>,
): st.Serializer<TIn, TOut | Uint8Array> {
    const lengthSize = st.estimateSize(bytes, new Uint8Array());
    return {
        estimateSize(value) {
            const bodySize = st.estimateSize(type, value);
            return bodySize + lengthSize;
        },
        write(ctx, value) {
            const data = st.write(type, value);
            bytes.write(ctx, data);
        },
        read(ctx) {
            const data = bytes.read(ctx);
            try {
                return st.read(type, data);
            } catch {
                return data;
            }
        },
    };
}
