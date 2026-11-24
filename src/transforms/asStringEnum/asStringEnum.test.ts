import { st } from "../../index.ts";
import { describe, expect, it } from "vitest";
const { assertEncodesAndDecodes, assertEncodeThrows, assertDecodesFrom } =
    st.createTestingUtils(expect);

describe("st.asStringEnum", () => {
    it("encode correctly", () => {
        const serializer = st.asStringEnum(st.u8(), { foo: 1, bar: 2, char: 3 });
        assertEncodesAndDecodes({ serializer, value: "foo" });
        assertEncodesAndDecodes({ serializer, value: "bar" });
        assertEncodesAndDecodes({ serializer, value: "char" });
    });

    it("allows skipped values", () => {
        const serializer = st.asStringEnum(st.u8(), { foo: 1, bar: 5 });
        assertEncodesAndDecodes({ serializer, value: "foo" });
        assertEncodesAndDecodes({ serializer, value: "bar" });
    });

    it("Works with string", () => {
        const serializer = st.asStringEnum(st.string(st.u8()), {
            foo: "A",
            bar: "B",
        });
        assertEncodesAndDecodes({ serializer, value: "foo" });
        assertEncodesAndDecodes({ serializer, value: "bar" });
    });

    it("Decodes bytes as expected", () => {
        const serializer = st.asStringEnum(st.u8(), {
            zero: 0,
            one: 1,
        });
        assertDecodesFrom({ serializer, data: [0], expected: "zero" });
        assertDecodesFrom({ serializer, data: [1], expected: "one" });
    });

    it("Throws on invalid value", () => {
        const serializer = st.asStringEnum(st.string(st.u8()), {
            foo: "A",
            bar: "B",
        });
        assertEncodeThrows({ serializer, value: "invalid" });
    });

    it("Throws when invalid lookup value", () => {
        assertEncodeThrows({
            serializer: st.asStringEnum(st.u8(), {
                tooBig: 256,
            }),
            value: "tooBig",
        });
    });
});
