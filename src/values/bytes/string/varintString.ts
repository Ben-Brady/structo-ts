import { st } from "../../../index.ts";

/**
 * The amount of characters a string can be when using the scratch buffer
 * This is exported for testing, shouldn't be made public
 */
export const SCATCH_SIZE = 1024 * 32;

// use a scratch buffer to avoid creating garbage
// Note: update tests when modifying scratch length
const scratch = new Uint8Array(SCATCH_SIZE);

export function varintString(length: st.Serializer<number>): st.Serializer<string> {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    return {
        estimateSize: (value) => value.length + st.estimateSize(length, value.length),
        write: (ctx, value) => {
            st.helpers.assertIsType(value, "string");

            let bytes: Uint8Array;
            if (value.length * 2 > SCATCH_SIZE) {
                bytes = encoder.encode(value);
            } else {
                const written = encoder.encodeInto(value, scratch).written;
                bytes = scratch.subarray(0, written);
            }

            const size = bytes.byteLength;

            length.write(ctx, size);
            ctx.reserve(size);
            ctx.bytes.set(bytes, ctx.offset);
            ctx.offset += size;
        },
        read: (ctx) => {
            const size = length.read(ctx);
            st.helpers.assertHasRemainingSpace(ctx, size);

            const section = ctx.bytes.subarray(ctx.offset, ctx.offset + size);
            ctx.offset += size;
            return decoder.decode(section);
        },
    };
}
