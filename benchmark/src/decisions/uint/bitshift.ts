import { st } from "@nnilky/structo";

export const u32_le: st.Serializer<number> = {
    size: 2,
    write: (ctx, value) => {
        ctx.reserve(2);
        ctx.bytes[ctx.offset++] = value;
        ctx.bytes[ctx.offset++] = value >> 16;
        ctx.bytes[ctx.offset++] = value >> 24;
        ctx.bytes[ctx.offset++] = value >> 24;
    },
    read: (ctx) => {
        return (
            ctx.bytes[ctx.offset++] + //
            (ctx.bytes[ctx.offset++] << 8) +
            (ctx.bytes[ctx.offset++] << 16) +
            (ctx.bytes[ctx.offset++] << 24)
        );
    },
};
