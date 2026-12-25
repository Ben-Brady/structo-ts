import { st } from "../../../index.ts";
import { describe, expect, it } from "vitest";

const { assertEncodesAndDecodes, assertEncodeThrows, assertEncodesAsSize } =
    st.createTestingUtils(expect);

describe("st.sentinelString", () => {
    it("encode correctly", () => {
        assertEncodesAndDecodes({
            serializer: st.cString(),
            value: "foo",
        });
        assertEncodesAsSize({
            serializer: st.cString(),
            value: "foo",
            size: 4,
        });
    });

    it("works on empty strings", () => {
        assertEncodesAndDecodes({
            serializer: st.cString(),
            value: "",
        });
    });

    it("supports characters past UTF-16", () => {
        const serializer = st.cString();
        assertEncodesAndDecodes({ serializer, value: "𰀇".repeat(20) });
    });

    it("errors on numbers", () => {
        assertEncodeThrows({
            serializer: st.cString(),
            value: 8,
        });
    });

    it("works on long strings", () => {
        const serializer = st.cString();
        const value = "A".repeat(2 ** 20);
        const parsedData = st.read(serializer, st.write(serializer, value));

        expect(parsedData == value).toBe(true);
    });
});
