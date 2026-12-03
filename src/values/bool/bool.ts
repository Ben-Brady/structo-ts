import { st } from "../../index.js";

export const bool = (): st.Serializer<boolean> => ({
    size: 1,
    write(ctx, value) {
        st.helpers.assertIsType(value, "boolean");

        ctx.reserve(1);
        ctx.bytes[ctx.offset] = value ? 1 : 0;
        ctx.offset += 1;
    },
    read(ctx) {
        const byte = ctx.bytes[ctx.offset];
        ctx.offset += 1;

        if (byte === 0) return false;
        if (byte === 1) return true;
        throw new Error(`Unexpected Byte ${byte}`);
    },
});
