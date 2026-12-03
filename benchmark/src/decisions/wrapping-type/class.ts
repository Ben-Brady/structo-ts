import type { st } from "@nnilky/structo";

export function f32(endian: "little" | "big" = "little"): st.Serializer<number> {
    return new F32(endian);
}

class F32 implements st.Serializer<number> {
    littleEndian: boolean;
    size = 4;
    constructor(endian: "little" | "big" = "little") {
        this.littleEndian = endian === "little";
    }

    write(ctx: st.WriterContext, value: number) {
        ctx.reserve(4);
        ctx.view.setFloat32(ctx.offset, value, this.littleEndian);
        ctx.offset += 4;
    }
    read(ctx: st.ReaderContext): number {
        const value = ctx.view.getFloat32(ctx.offset, this.littleEndian);
        ctx.offset += 4;
        return value;
    }
}
