import type { st } from "@nnilky/structo";

export const f32: st.Serializer<number> = {
    size: 4,
    write: (ctx, value) => {
        ctx.reserve(4);
        ctx.view.setFloat32(ctx.offset, value, true);
        ctx.offset += 4;
    },
    read: (ctx) => {
        const value = ctx.view.getFloat32(ctx.offset, true);
        ctx.offset += 4;
        return value;
    },
};
