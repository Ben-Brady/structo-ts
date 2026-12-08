import { describe, expect, expectTypeOf, it } from "vitest";
import { st } from "../../index.ts";

const { assertEncodesAndDecodes, assertEncodeThrows, assertDecodesFrom } =
    st.createTestingUtils(expect);

describe("st.asFallibleType", () => {
    expectTypeOf(st.asFallibleType(st.bytes(st.u8()), st.string(st.u16()))).toEqualTypeOf<
        st.Serializer<string, string | Uint8Array>
    >();

    expectTypeOf(st.asFallibleType(st.bytes(st.u8()), st.u16())).toEqualTypeOf<
        st.Serializer<number, number | Uint8Array>
    >();

    it("encode correctly", () => {
        assertEncodesAndDecodes({
            serializer: st.asFallibleType(
                st.bytes(st.u8()), //
                st.object({ a: st.u8(), b: st.u8() }),
            ),
            value: { a: 1, b: 2 },
        });
    });

    it("allow nested writing", () => {
        const serializer = st.object({
            a: st.asLiteral(st.u8(), 1),
            body: st.asFallibleType(st.bytes(st.u8()), st.object({ b: st.asLiteral(st.u8(), 2) })),
        });

        assertEncodesAndDecodes({
            serializer,
            value: { a: 1, body: { b: 2 } },
        });
    });

    it("throws error if encoded value is too big", () => {
        assertEncodeThrows({
            serializer: st.asFallibleType(
                st.bytes(st.u8()), //
                st.fixedArray(500, st.u8()),
            ),
            value: Array.from({ length: 500 }, () => 0),
        });
    });

    it("falls back to bytes if decoding fails ", () => {
        assertDecodesFrom({
            serializer: st.asFallibleType(
                st.bytes(st.u8()), //
                st.object({ a: st.u8(), b: st.u8() }),
            ),
            data: [1, 3, 3],
            expected: new Uint8Array([3]) as Uint8Array<ArrayBufferLike>,
        });
    });
});
