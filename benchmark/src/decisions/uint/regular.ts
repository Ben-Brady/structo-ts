import { st } from "@nnilky/structo";

export function u16(endian: "little" | "big" = "little"): st.Serializer<number> {
    const littleEndian = endian === "little";
    return {
        size: 2,
        write: (ctx, value) => {
            if (!Number.isInteger(value)) {
                throw new Error(`${value} is not an integer`);
            }

            ctx.reserve(2);
            ctx.view.setUint16(ctx.offset, value, littleEndian);
            ctx.offset += 2;
        },
        read: (ctx) => {
            const value = ctx.view.getUint16(ctx.offset, littleEndian);
            ctx.offset += 2;
            return value;
        },
    };
}
