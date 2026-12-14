import { st } from "../src/index.ts";

export function bytesLiteral(bytes: Uint8Array | number[]): st.Serializer<Uint8Array> {
    bytes = new Uint8Array(bytes);

    function assertEqualLiteral(value: Uint8Array) {
        if (bytes.length !== value.length) throw new Error("Invalid Byte Literal");
        for (let i = 0; i < bytes.length; i++) {
            if (bytes[i] !== value[i]) throw new Error("Invalid Byte Literal");
        }
    }
    return {
        size: bytes.length,
        write(ctx, value) {
            assertEqualLiteral(value);

            ctx.reserve(bytes.length);
            ctx.bytes.set(bytes, ctx.offset);
            ctx.offset += bytes.length;
        },
        read(ctx) {
            const value = ctx.bytes.slice(ctx.offset, ctx.offset + bytes.length);
            ctx.offset += bytes.length;

            assertEqualLiteral(value);
            return value;
        },
    };
}
