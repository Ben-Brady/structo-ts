import { st } from "@nnilky/structo";

const buffer = new ArrayBuffer(4);
const byteArr = new Uint8Array(buffer);
const floats = new Float32Array(buffer);

export function f32_le(): st.Serializer<number> {
    return {
        size: 4,
        write: (ctx, value) => {
            ctx.reserve(4);
            floats[0] = value;
            ctx.bytes[ctx.offset] = byteArr[0];
            ctx.bytes[ctx.offset + 1] = byteArr[1];
            ctx.bytes[ctx.offset + 2] = byteArr[2];
            ctx.bytes[ctx.offset + 3] = byteArr[3];
            ctx.offset += 4;
        },
        read: (ctx) => {
            byteArr[0] = ctx.bytes[ctx.offset];
            byteArr[1] = ctx.bytes[ctx.offset + 1];
            byteArr[2] = ctx.bytes[ctx.offset + 2];
            byteArr[3] = ctx.bytes[ctx.offset + 3];
            ctx.offset += 4;
            return floats[0];
        },
    };
}
