import { st } from "../../../index.ts";

export function fastString(length: st.Serializer<number>): st.Serializer<string> {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    if (length.size === undefined) {
        throw new Error("Must have a fixed length size");
    }

    return {
        estimateSize: (value) => value.length + st.estimateSize(length, value.length),
        write: (ctx, value) => {
            if (typeof value !== "string") throw new Error("Expected String");

            let stringOffset = ctx.offset + length.size!;

            // assume 1 byte per character
            ctx.reserve(length.size! + value.length);
            let target = new Uint8Array(ctx.buffer, stringOffset, value.length);
            let { written, read } = encoder.encodeInto(value, target);

            // try again with 2 bytes per character
            if (read < value.length) {
                const remainingString = value.slice(read);
                const maxSize = written + remainingString.length * 2;
                ctx.reserve(length.size! + maxSize);
                let target = new Uint8Array(ctx.buffer, stringOffset, maxSize);
                written = encoder.encodeInto(remainingString, target).written;
            }

            length.write(ctx, written);
            ctx.offset += written;
        },
        read: (ctx) => {
            const size = length.read(ctx);
            let target = new Uint8Array(ctx.buffer, ctx.offset, size);
            ctx.offset += size;
            return decoder.decode(target);
        },
    };
}
