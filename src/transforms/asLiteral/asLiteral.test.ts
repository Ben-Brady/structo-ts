import { st } from "../../index.ts";
import { describe, expect, it } from "vitest";
const { assertEncodesAndDecodes, assertEncodeThrows } = st.createTestingUtils(expect);

describe("st.asLiteral", () => {
    it("encode correctly", () => {
        assertEncodesAndDecodes({
            serializer: st.asLiteral(st.u8(), 0),
            value: 0,
        });
        assertEncodesAndDecodes({
            serializer: st.asLiteral(st.string(st.u8()), "foo"),
            value: "foo",
        });
    });

    it("encode correctly with multiple valuse", () => {
        {
            const serializer = st.asLiteral(st.u8(), [0, 1, 2]);
            assertEncodesAndDecodes({ serializer, value: 0 });
            assertEncodesAndDecodes({ serializer, value: 1 });
            assertEncodesAndDecodes({ serializer, value: 2 });
        }
        {
            const serializer = st.asLiteral(st.string(st.u8()), ["boo", "far"]);
            assertEncodesAndDecodes({ serializer, value: "boo" });
            assertEncodesAndDecodes({ serializer, value: "far" });
        }
    });

    it("invalid literal errors", () => {
        assertEncodeThrows({
            serializer: st.asLiteral(st.u8(), [0, 1]),
            value: 2,
        });
        assertEncodeThrows({
            serializer: st.asLiteral(st.string(st.u8()), "A"),
            value: "B",
        });
    });

    () => {
        {
            const spec = st.asLiteral(st.u8(), 0);
            //@ts-expect-error, invalid union variant
            st.write(spec, 1);
        }
        {
            const spec = st.asLiteral(st.string(st.u8()), "foo");
            //@ts-expect-error, invalid literal value
            st.write(spec, "bar");
        }
        //@ts-expect-error, invalid inheritance
        st.asLiteral(st.string(st.u8()), 0);
    };
});
