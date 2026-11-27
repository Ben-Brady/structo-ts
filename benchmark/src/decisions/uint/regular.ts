import { st } from "@nnilky/structo";

export function u32(endian: "little" | "big" = "little"): st.Serializer<number> {
    const littleEndian = endian === "little";
    return {
        size: 4,
        write: (ctx, value) => {
            ctx.reserve(4);
            ctx.view.setUint32(ctx.offset, value, littleEndian);
            ctx.offset += 4;
        },
        read: (ctx) => {
            const value = ctx.view.getUint32(ctx.offset, littleEndian);
            ctx.offset += 4;
            return value;
        },
    };
}
