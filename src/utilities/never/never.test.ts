import { st } from "../../index.ts";
import { describe, expect, expectTypeOf, it } from "vitest";
const { assertEncodeThrows, assertDecodeThrows } = st.createTestingUtils(expect);

describe("st.never", () => {
    it(`writing throws an error`, () => {
        assertEncodeThrows({
            serializer: st.never(),
            value: undefined,
        });
    });

    it(`reading throws an error`, () => {
        assertDecodeThrows({
            serializer: st.never() as unknown as st.Serializer<any>,
            data: [],
        });
    });

    expectTypeOf(st.never()).toEqualTypeOf<st.Serializer<unknown>>();
    expectTypeOf(
        () => st.read(st.never(), new Uint8Array()), //
    ).returns.toEqualTypeOf<unknown>();
});
