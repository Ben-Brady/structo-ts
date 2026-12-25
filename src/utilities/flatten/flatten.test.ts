import { st } from "../../index.ts";
import { describe, expect, it } from "vitest";

const { assertEncodesAndDecodes, assertEncodesAs, assertDecodesFrom, assertMatchesSnapshot } =
    st.createTestingUtils(expect);

describe("st.flatten", () => {
    it("encode correctly", () => {
        assertEncodesAndDecodes({
            serializer: st.flatten(
                st.object({ a: st.u32(), b: st.u32() }),
                st.object({ c: st.u32(), d: st.u32() }),
            ),
            value: { a: 1, b: 2, c: 3, d: 4 },
        });
    });

    it("works with a single serializer", () => {
        assertEncodesAndDecodes({
            serializer: st.flatten(st.object({ a: st.u32(), b: st.u32() })),
            value: { a: 1, b: 2 },
        });
    });

    it("are encoded in correct order", () => {
        assertEncodesAs({
            serializer: st.flatten(
                st.object({ a: st.u8(), b: st.u8() }),
                st.object({ c: st.u8(), d: st.u8() }),
            ),
            value: { a: 1, b: 2, c: 3, d: 4 },
            expected: [1, 2, 3, 4],
        });
        assertDecodesFrom({
            serializer: st.flatten(
                st.object({ a: st.u8(), b: st.u8() }),
                st.object({ c: st.u8(), d: st.u8() }),
            ),
            data: [1, 2, 3, 4],
            expected: { a: 1, b: 2, c: 3, d: 4 },
        });
    });

    it("matches snapshots", () => {
        assertMatchesSnapshot({
            serializer: st.flatten(
                st.object({ a: st.u8(), b: st.u8() }),
                st.object({ c: st.u8(), d: st.u8() }),
            ),
            value: { a: 1, b: 2, c: 3, d: 4 },
        });
        assertMatchesSnapshot({
            serializer: st.flatten(
                st.object({
                    name: st.string(st.u32()),
                    age: st.f32(),
                }),
                st.object({ data: st.bytes(st.u32()) }),
            ),
            value: { name: "nnilky", age: 100, data: new Uint8Array([1, 2, 3, 4, 5, 6]) },
        });
    });

    st.flatten(
        st.object({
            name: st.string(st.u32()),
            age: st.f32(),
        }),
        st.object({ data: st.bytes(st.u32()) }),
    ) satisfies st.Serializer<{ name: string; age: number; data: Uint8Array }>;
});
