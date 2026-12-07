import { st } from "../../../index.ts";
import { describe, expect, it } from "vitest";
import { SCATCH_SIZE, varintString } from "./varintString.ts";
const { assertEncodesAndDecodes, assertEncodeThrows, assertEncodesAsSize, assertDecodeThrows } =
    st.createTestingUtils(expect);

describe("st.varintString", () => {
    it("encode correctly", () => {
        assertEncodesAndDecodes({
            serializer: varintString(st.u8()),
            value: "foo",
        });
    });

    it("works on empty strings", () => {
        assertEncodesAndDecodes({
            serializer: varintString(st.u32()),
            value: "",
        });
    });

    it("works with variable length values for length", () => {
        const VAR_INT: st.Serializer<number> = {
            size: undefined,
            read: (ctx) => st.u8().read(ctx),
            write: (ctx, value) => st.u8().write(ctx, value),
        };
        assertEncodesAndDecodes({
            serializer: varintString(VAR_INT),
            value: "345345",
        });
    });

    it("supports characters past UTF-16", () => {
        const serializer = varintString(st.u32());
        assertEncodesAndDecodes({ serializer, value: "𰀇".repeat(20) });
    });

    it("errors on numbers", () => {
        assertEncodeThrows({
            serializer: varintString(st.u8()),
            value: 8,
        });
    });

    it("works on long strings", () => {
        const serializer = varintString(st.u32());
        const value = "A".repeat(2 ** 20);
        const parsedData = st.read(serializer, st.write(serializer, value));

        expect(parsedData == value).toBe(true);
    });

    it("works on strings near scratch size", () => {
        const serializer = varintString(st.u32());
        assertEncodesAsSize({
            serializer,
            value: "A".repeat(SCATCH_SIZE),
            size: SCATCH_SIZE + 4,
        });
        assertEncodesAsSize({
            serializer,
            value: "A".repeat(SCATCH_SIZE - 1),
            size: SCATCH_SIZE - 1 + 4,
        });
        assertEncodesAsSize({
            serializer,
            value: "A".repeat(SCATCH_SIZE + 1),
            size: SCATCH_SIZE + 1 + 4,
        });
        assertEncodesAsSize({
            serializer,
            value: "A".repeat(SCATCH_SIZE * 2 + 1),
            size: SCATCH_SIZE * 2 + 1 + 4,
        });
    });

    it("errors on too long strings", () => {
        assertEncodeThrows({
            serializer: varintString(st.u8()),
            value: "A".repeat(256),
        });
    });

    it("errors on invalid length", () => {
        assertDecodeThrows({
            serializer: varintString(st.u32()),
            data: [255, 255, 255, 255, 0, 0, 0, 0],
        });
    });
});
