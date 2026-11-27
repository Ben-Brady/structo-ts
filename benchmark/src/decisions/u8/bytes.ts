import { st } from "@nnilky/structo";

export const u8: st.Serializer<number> = {
    size: 1,
    write: (ctx, value) => {
        ctx.reserve(1);
        ctx.bytes[ctx.offset++] = value;
    },
    read: (ctx) => {
        return ctx.bytes[ctx.offset++];
    },
};
