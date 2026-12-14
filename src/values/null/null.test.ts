import { st } from "../../index.ts";
import { describe, expect, it } from "vitest";
const {
    assertEncodesAndDecodes,
    assertEncodeThrows,
    assertEncodesAs,
    assertDecodeThrows,
    assertDecodesFrom,
    assertMatchesSnapshot,
} = st.createTestingUtils(expect);

describe("st.null", () => {
    it("encode correctly", () => {
        assertEncodesAndDecodes({
            serializer: st.null(),
            value: null,
        });
        assertEncodesAs({
            serializer: st.null(),
            value: null,
            expected: [0],
        });
    });

    it("reading invalid byte", () => {
        assertDecodesFrom({
            serializer: st.null(),
            data: [0],
            expected: null,
        });
    });

    it("throws error on reading invalid byte", () => {
        for (let i = 1; i < 256; i++) {
            assertDecodeThrows({
                serializer: st.null(),
                data: [i],
            });
        }
    });

    it("throws error on writing invalid", () => {
        assertEncodeThrows({
            serializer: st.null(),
            value: 1,
        });
    });

    it("matches snapshot", () => {
        assertMatchesSnapshot({
            serializer: st.null(),
            value: null,
        });
        assertMatchesSnapshot({
            serializer: st.array(st.u16(), st.null()),
            value: [null, null, null],
        });
    });
});
