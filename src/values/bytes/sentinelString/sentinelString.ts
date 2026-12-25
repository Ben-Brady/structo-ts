import { st } from "../../../index.ts";
/**
 * The amount of characters a string can be when using the scratch buffer
 * This is exported for testing, shouldn't be made public
 */
export const SCATCH_SIZE = 1024 * 32;

// use a scratch buffer to avoid creating garbage
// Note: update tests when modifying scratch length
const scratch = new Uint8Array(SCATCH_SIZE);

export function sentinelString(sentinel: number): st.Serializer<string> {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    return {
        estimateSize: (value) => value.length + 1,
        write: (ctx, value) => {
            st.helpers.assertIsType(value, "string");

            let bytes: Uint8Array;
            if (value.length * 2 > SCATCH_SIZE) {
                bytes = encoder.encode(value);
            } else {
                const written = encoder.encodeInto(value, scratch).written;
                bytes = scratch.subarray(0, written);
            }

            if (bytes.includes(sentinel)) {
                st.helpers.error(`sentinelString cannot sentinel byte: ${sentinel}`);
            }

            const size = bytes.byteLength;
            ctx.reserve(size + 1);
            ctx.bytes.set(bytes, ctx.offset);
            ctx.bytes[ctx.offset + size] = sentinel;
            ctx.offset += size + 1;
        },
        read: (ctx) => {
            const start = ctx.offset;
            while (ctx.bytes[ctx.offset++] !== sentinel) {}

            const section = ctx.bytes.subarray(start, ctx.offset - 1);
            return decoder.decode(section);
        },
    };
}
