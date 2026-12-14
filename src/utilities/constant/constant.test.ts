import { st } from "../../index.ts";
import { describe, expect, it } from "vitest";
const { assertEncodesAndDecodes, assertEncodesAs, assertEncodesAsSize, assertMatchesSnapshot } =
    st.createTestingUtils(expect);

describe("st.constant", () => {
    it(`write/read test`, () => {
        assertEncodesAndDecodes({ serializer: st.constant(null), value: null });
        assertEncodesAndDecodes({ serializer: st.constant(1), value: 1 });
    });

    it(`doesn't throw on invalid value`, () => {
        assertEncodesAndDecodes({
            serializer: st.constant(null),
            value: 1 as any,
            expected: null,
        });
    });

    it(`encodes to zero bytes`, () => {
        assertEncodesAsSize({
            serializer: st.constant(1),
            value: 1,
            size: 0,
        });
    });

    it(`matches snapshots`, () => {
        assertMatchesSnapshot({ serializer: st.constant(null), value: null });
    });
});
