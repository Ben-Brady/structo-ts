import { st } from "@nnilky/structo";

export const u8: st.Serializer<number> = {
    size: 1,
    write: (ctx, value) => {
        ctx.reserve(1);
        ctx.view.setUint8(ctx.offset++, value);
    },
    read: (ctx) => {
        return ctx.view.getUint8(ctx.offset++);
    },
};
