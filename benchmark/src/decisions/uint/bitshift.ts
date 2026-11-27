import { st } from "@nnilky/structo";

export const u16_le: st.Serializer<number> = {
    size: 2,
    write: (ctx, value) => {
        st.helpers.assertInteger(value);
        st.helpers.assertInRange(value, 0, 2 ** 16);

        ctx.reserve(2);
        ctx.bytes[ctx.offset++] = value & 255;
        ctx.bytes[ctx.offset++] = value >> 8;
    },
    read: (ctx) => {
        return ctx.bytes[ctx.offset++] + (ctx.bytes[ctx.offset++] << 8);
    },
};
