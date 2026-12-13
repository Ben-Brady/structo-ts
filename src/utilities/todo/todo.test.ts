import { st } from "../../index.ts";
import { describe, expect, it } from "vitest";
const { assertEncodeThrows, assertDecodeThrows } = st.createTestingUtils(expect);

describe("st.todo", () => {
    it(`writing throws an error`, () => {
        assertEncodeThrows({
            serializer: st.todo(),
            value: undefined,
        });
    });

    it(`reading throws an error`, () => {
        assertDecodeThrows({
            serializer: st.todo(),
            data: [],
        });
    });
});
