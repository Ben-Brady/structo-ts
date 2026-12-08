import { describe, expect, expectTypeOf, it } from "vitest";
import { st } from "../../index.ts";

const { assertEncodesAndDecodes, assertEncodeThrows, assertDecodesFrom } =
    st.createTestingUtils(expect);

describe("st.asType", () => {
    expectTypeOf(st.asType(st.bytes(st.u8()), st.string(st.u16()))).toEqualTypeOf<
        st.Serializer<string, string>
    >();

    expectTypeOf(st.asType(st.bytes(st.u8()), st.u16())).toEqualTypeOf<
        st.Serializer<number, number>
    >();

    it("encode correctly", () => {
        assertEncodesAndDecodes({
            serializer: st.asType(
                st.bytes(st.u8()), //
                st.object({ a: st.u8(), b: st.u8() }),
            ),
            value: { a: 1, b: 2 },
        });
    });

    it("throws error if encoded value is too big", () => {
        assertEncodeThrows({
            serializer: st.asType(
                st.bytes(st.u8()), //
                st.fixedArray(500, st.u8()),
            ),
            value: Array.from({ length: 500 }, () => 0),
        });
    });

    it("Decodes to spec", () => {
        assertDecodesFrom({
            serializer: st.asType(
                st.bytes(st.u32()),
                st.object({
                    a: st.u16(),
                    b: st.u8(),
                }),
            ),
            data: [3, 0, 0, 0, 10, 0, 2],
            expected: { a: 10, b: 2 },
        });
    });

    it("allow nested writing", () => {
        const serializer = st.flatten(
            st.object({ a: st.asLiteral(st.u8(), 1) }),
            st.asType(
                st.bytes(st.u8()), //
                st.object({ b: st.asLiteral(st.u8(), 2) }),
            ),
        );

        assertEncodesAndDecodes({
            serializer,
            value: { a: 1, b: 2 },
        });
    });
});
