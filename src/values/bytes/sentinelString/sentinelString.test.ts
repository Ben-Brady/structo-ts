import { st } from "../../../index.ts";
import { describe, expect, it } from "vitest";

const { assertEncodesAndDecodes, assertEncodeThrows, assertEncodesAsSize } =
    st.createTestingUtils(expect);

describe("st.sentinelString", () => {
    it("encode correctly", () => {
        assertEncodesAndDecodes({
            serializer: st.sentinelString(0),
            value: "foo",
        });
        assertEncodesAsSize({
            serializer: st.sentinelString(0),
            value: "foo",
            size: 4,
        });
    });

    it("works on empty strings", () => {
        assertEncodesAndDecodes({
            serializer: st.sentinelString(0),
            value: "",
        });
    });

    it("supports characters past UTF-16", () => {
        const serializer = st.sentinelString(0);
        assertEncodesAndDecodes({ serializer, value: "𰀇".repeat(20) });
    });

    it("errors on numbers", () => {
        assertEncodeThrows({
            serializer: st.sentinelString(0),
            value: 8,
        });
    });

    it("works on long strings", () => {
        const serializer = st.sentinelString(0);
        const value = "A".repeat(2 ** 20);
        const parsedData = st.read(serializer, st.write(serializer, value));

        expect(parsedData == value).toBe(true);
    });
});
