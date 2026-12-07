import { st } from "../../../index.ts";
import { describe, expect, it } from "vitest";
import { fastString } from "./fastString.ts";

const { assertEncodesAndDecodes, assertEncodeThrows, assertEncodesAsSize, assertDecodeThrows } =
    st.createTestingUtils(expect);

describe("fastString", () => {
    it("encode correctly", () => {
        assertEncodesAndDecodes({
            serializer: fastString(st.u8()),
            value: "foo",
        });
        assertEncodesAsSize({
            serializer: fastString(st.u8()),
            value: "foo",
            size: 4,
        });
    });

    it("works on empty strings", () => {
        assertEncodesAndDecodes({
            serializer: fastString(st.u32()),
            value: "",
        });
    });

    it("does not work iwth variable length values for length", () => {
        const VAR_INT: st.Serializer<number> = {
            size: undefined,
            read: (ctx) => st.u8().read(ctx),
            write: (ctx, value) => st.u8().write(ctx, value),
        };
        expect(() => fastString(VAR_INT)).toThrow();
    });

    it("supports characters past UTF-16", () => {
        const serializer = fastString(st.u32());
        assertEncodesAndDecodes({ serializer, value: "𰀇".repeat(20) });
    });

    it("errors on numbers", () => {
        assertEncodeThrows({
            serializer: fastString(st.u8()),
            value: 8,
        });
    });

    it("works on long strings", () => {
        const serializer = fastString(st.u32());
        const value = "A".repeat(2 ** 20);
        const parsedData = st.read(serializer, st.write(serializer, value));

        expect(parsedData == value).toBe(true);
    });

    it("errors on too long strings", () => {
        assertEncodeThrows({
            serializer: fastString(st.u8()),
            value: "A".repeat(256),
        });
    });

    it("errors on invalid length", () => {
        assertDecodeThrows({
            serializer: fastString(st.u32()),
            data: [255, 255, 255, 255, 0, 0, 0, 0],
        });
    });
});
