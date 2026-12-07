import { st } from "../../../index.ts";

export function fastString(length: st.Serializer<number>): st.Serializer<string> {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    if (length.size === undefined) {
        throw new Error("Must have a fixed length size");
    }

    return {
        estimateSize: (value) => {
            return value.length + st.estimateSize(length, value.length);
        },
        write: (ctx, value) => {
            st.helpers.assertIsType(value, "string");

            let stringOffset = ctx.offset + length.size!;

            // assume 1 byte per character
            ctx.reserve(length.size! + value.length);
            let target = ctx.bytes.subarray(stringOffset, stringOffset + value.length);
            let { written, read } = encoder.encodeInto(value, target);

            // try again with 2 bytes per character
            if (read < value.length) {
                ctx.reserve(length.size! + value.length * 2);
                let target = ctx.bytes.subarray(stringOffset, stringOffset + value.length * 2);
                written = encoder.encodeInto(value, target).written;
            }

            length.write(ctx, written);
            ctx.offset += written;
        },
        read: (ctx) => {
            const size = length.read(ctx);
            st.helpers.assertHasRemainingSpace(ctx, size);

            let target = ctx.bytes.subarray(ctx.offset, ctx.offset + size);
            ctx.offset += size;
            return decoder.decode(target);
        },
    };
}
