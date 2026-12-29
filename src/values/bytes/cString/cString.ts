import { st } from "../../../index.ts";

export function cString(): st.Serializer<string> {
    const decoder = new TextDecoder();

    return {
        estimateSize: (value) => value.length + 1,
        write: (ctx, value) => {
            st.helpers.assertIsType(value, "string");

            ctx.reserve(value.length + 1);
            for (let i = 0; i < value.length; i++) {
                const byte = value.charCodeAt(i);
                if (byte > 127) throw new Error(`Invalid character in cString: ${value[i]}`);
                ctx.bytes[ctx.offset++] = byte;
            }
            ctx.bytes[ctx.offset++] = 0;
        },
        read: (ctx) => {
            const start = ctx.offset;
            while (ctx.bytes[ctx.offset++] !== 0) {}

            const section = ctx.bytes.subarray(start, ctx.offset - 1);
            return decoder.decode(section);
        },
    };
}
