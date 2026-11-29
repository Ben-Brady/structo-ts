import { describe, expect, it } from "vitest";
import { st } from "../../index.ts";

const toBytes = (bytes: Uint8Array) => Array.from(bytes);

describe("st.writeInto", () => {
    it("bytes are actually written", () => {
        {
            const buffer = new Uint8Array(32);
            st.writeInto(buffer, 0, st.u32(), 10);
            expect(toBytes(buffer.slice(0, 4))) //
                .toEqual([10, 0, 0, 0]);
        }
        {
            const buffer = new Uint8Array(32);
            st.writeInto(buffer, 28, st.u32(), 10);
            expect(toBytes(buffer.slice(28, 32))) //
                .toEqual([10, 0, 0, 0]);
        }
    });

    it("SharedArrayBuffer works", () => {
        {
            const bytes = new Uint8Array(new SharedArrayBuffer(32));
            st.writeInto(bytes, 0, st.u32(), 10);
            expect(toBytes(bytes.slice(0, 4))) //
                .toEqual([10, 0, 0, 0]);
        }
        {
            const bytes = new Uint8Array(new SharedArrayBuffer(32));
            st.writeInto(bytes, 28, st.u32(), 10);
            expect(toBytes(bytes.slice(28, 32))) //
                .toEqual([10, 0, 0, 0]);
        }
    });

    it("returns bytes written correctly", () => {
        const buffer = new Uint8Array(32);
        {
            const normalSize = st.writeInto(buffer, 0, st.u32(), 10);
            expect(normalSize).toBe(4);
        }
        {
            const offsettedSize = st.writeInto(buffer, 5, st.u32(), 10);
            expect(offsettedSize).toBe(4);
        }
    });

    it("errors when overflowing", () => {
        {
            expect(() => {
                const buffer = new Uint8Array(7);
                st.writeInto(buffer, 0, st.u64(), 10);
            }).toThrow();
        }
        {
            expect(() => {
                const buffer = new Uint8Array(16);
                st.writeInto(buffer, 9, st.u64(), 10);
            }).toThrow();
        }
    });

    // Allow proper inferance
    () => {
        const serializer = st.object({ literal: st.asLiteral(st.u8(), 1) });
        const buffer = new Uint8Array();
        st.writeInto(buffer, 0, serializer, { literal: 1 });
    };
});
