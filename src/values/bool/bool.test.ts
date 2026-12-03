import { st } from "../../index.ts";
import { describe, expect, it } from "vitest";
const {
    assertEncodesAndDecodes,
    assertEncodeThrows,
    assertDecodeThrows,
    assertDecodesFrom,
    assertMatchesSnapshot,
} = st.createTestingUtils(expect);

describe("st.bool", () => {
    it("encode correctly", () => {
        assertEncodesAndDecodes({
            serializer: st.bool(),
            value: true,
        });
        assertEncodesAndDecodes({
            serializer: st.bool(),
            value: false,
        });
    });

    it(" reading invalid byte", () => {
        assertDecodesFrom({
            serializer: st.bool(),
            data: [0],
            expected: false,
        });
        assertDecodesFrom({
            serializer: st.bool(),
            data: [1],
            expected: true,
        });
    });

    it("throws error on reading invalid byte", () => {
        for (let i = 2; i < 256; i++) {
            assertDecodeThrows({
                serializer: st.bool(),
                data: [i],
            });
        }
    });

    it("throws error on writing invalid", () => {
        assertEncodeThrows({
            serializer: st.bool(),
            value: 1,
        });
    });

    it(" error on invalid value", () => {
        assertMatchesSnapshot({
            serializer: st.bool(),
            value: true,
        });
        assertMatchesSnapshot({
            serializer: st.bool(),
            value: false,
        });
        assertMatchesSnapshot({
            serializer: st.array(st.u16(), st.bool()),
            value: [false, false, false, true, false],
        });
    });
});
