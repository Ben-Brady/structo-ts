import { st } from "../../index.ts";

const Null = (): st.Serializer<null> => ({
    size: 1,
    write(ctx, value) {
        st.helpers.assertIsEqual(value, null);

        ctx.reserve(1);
        ctx.bytes[ctx.offset] = 0;
        ctx.offset += 1;
    },
    read(ctx) {
        const byte = ctx.bytes[ctx.offset];
        ctx.offset += 1;

        if (byte === 0) return null;
        throw new Error(`Expected null byte, got ${byte}`);
    },
});

export { Null as null };
