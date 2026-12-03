import type { st } from "@nnilky/structo";

export function f32(endian: "little" | "big" = "little"): st.Serializer<number> {
    const littleEndian = endian === "little";
    return {
        size: 4,
        write: (ctx, value) => {
            ctx.reserve(4);
            ctx.view.setFloat32(ctx.offset, value, littleEndian);
            ctx.offset += 4;
        },
        read: (ctx) => {
            const value = ctx.view.getFloat32(ctx.offset, littleEndian);
            ctx.offset += 4;
            return value;
        },
    };
}
