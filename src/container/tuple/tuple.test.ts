import { st } from "../../index.ts";
import { describe, expect, expectTypeOf, it } from "vitest";

const {
    assertEncodesAndDecodes,
    assertEncodesAs,
    assertDecodesFrom,
    assertEncodeThrows,
    assertEncodesAsSize,
    assertMatchesSnapshot,
} = st.createTestingUtils(expect);

describe("st.tuple", () => {
    it("encode correctly", () => {
        const serializer = st.tuple(st.u8(), st.string(st.u8()));
        assertEncodesAndDecodes({ serializer, value: [10, "foo"] });
        assertEncodesAndDecodes({ serializer, value: [1, "basdfasdf"] });
    });

    it("handles zero lengthed tuples", () => {
        const serializer = st.tuple();
        assertEncodesAndDecodes({ serializer, value: [], expected: [] });
        assertEncodesAs({ serializer, value: [], expected: [] });
        assertDecodesFrom({ serializer, data: [], expected: [] });
    });

    it("errors on invalid length", () => {
        assertEncodeThrows({
            serializer: st.tuple(),
            value: [1],
        });
        assertEncodeThrows({
            serializer: st.tuple(st.u16(), st.u8()),
            value: [1, 2, 3],
        });
    });

    it("encodes snapshots", () => {
        assertMatchesSnapshot({
            serializer: st.tuple(st.u8(), st.string(st.u8())),
            value: [123, "foo"],
        });
        assertMatchesSnapshot({
            serializer: st.tuple(st.u8(), st.u16(), st.u32()),
            value: [123, 1, 3],
        });
    });

    expectTypeOf(st.tuple()) //
        .toEqualTypeOf<st.Serializer<[]>>();
    expectTypeOf(st.tuple(st.u32())) //
        .toEqualTypeOf<st.Serializer<[number]>>();
    expectTypeOf(st.tuple(st.u32(), st.string(st.u8()), st.string(st.u8()))) //
        .toEqualTypeOf<st.Serializer<[number, string, string]>>();
});
