import { asLiteral, st } from "../../index.ts";
import { describe, expect, expectTypeOf, it } from "vitest";

const { assertEncodesAndDecodes, assertEncodeThrows, assertEncodesAsSize, assertMatchesSnapshot } =
    st.createTestingUtils(expect);

describe("st.objectUnion", () => {
    it("Works with number tags", () => {
        const TagType = st.asLiteral(st.u8(), 0, 1);
        const serializer = st.objectUnion(TagType, "tag", {
            0: st.object({
                tag: st.asLiteral(st.u8(), 0),
            }),
            1: st.object({
                tag: st.asLiteral(st.u8(), 1),
            }),
        });
        assertEncodesAndDecodes({ serializer, value: { tag: 0 } });
        assertEncodesAndDecodes({ serializer, value: { tag: 1 } });
    });

    it("Works with string tags", () => {
        const TagType = st.string(st.u8());
        const serializer = st.objectUnion(TagType, "tag", {
            A: st.object({
                tag: st.asLiteral(TagType, "A"),
            }),
            bb: st.object({
                tag: st.asLiteral(TagType, "bb"),
                b: st.u32(),
            }),
            ccc: st.object({
                tag: st.asLiteral(TagType, "ccc"),
                c: st.asLiteral(st.u8(), 0),
            }),
        });
        assertEncodesAndDecodes({ serializer, value: { tag: "A" } });
        assertEncodesAndDecodes({ serializer, value: { tag: "bb", b: 1 } });
        assertEncodesAndDecodes({ serializer, value: { tag: "ccc", c: 0 } });
    });

    it("Works with st.Add", () => {
        const PacketTag = st.asStringEnum(st.u8(), {
            "movement": 0,
            "menu-action": 1,
        });

        const Packet = st.objectUnion(PacketTag, "tag", {
            "movement": st.lazy(() => MovementPacket),
            "menu-action": st.lazy(() => MenuActionPacket),
        });

        const MovementPacket = st.object({
            tag: st.asLiteral(PacketTag, "movement"),
            direction: st.object({
                x: st.f16(),
                y: st.f16(),
                z: st.f16(),
            }),
        });

        const MenuActionPacket = st.object({
            tag: st.asLiteral(PacketTag, "menu-action"),
            menuId: st.u16(),
            actionId: st.u16(),
        });

        assertEncodesAndDecodes({
            serializer: Packet,
            value: { tag: "movement", direction: { x: 1, y: 2, z: 2 } },
        });
        assertEncodesAndDecodes({
            serializer: Packet,
            value: { tag: "menu-action", menuId: 1, actionId: 2 },
        });
    });

    it("Works with asStringEnum tags", () => {
        const TagType = st.asStringEnum(st.u8(), {
            a: 1,
            b: 2,
            c: 3,
        });
        const serializer = st.objectUnion(TagType, "tag", {
            a: st.object({
                tag: st.asLiteral(TagType, "a"),
            }),
            b: st.object({
                tag: st.asLiteral(TagType, "b"),
                b: st.u32(),
            }),
            c: st.object({
                tag: st.asLiteral(TagType, "c"),
                c: st.u32(),
            }),
        });
        assertEncodesAndDecodes({ serializer, value: { tag: "a" } });
        assertEncodesAndDecodes({ serializer, value: { tag: "b", b: 1 } });
        assertEncodesAndDecodes({ serializer, value: { tag: "c", c: 0 } });
    });

    // Expects invalid literal value to error
    // TODO: Update types
    // () => {
    //     const TagType = st.string(st.u8());
    //     st.objectUnion(TagType, "tag", {
    //         //@ts-expect-error, incorrect type
    //         a: st.object({
    //             tag: st.asLiteral(st.u8(), 0),
    //         }),

    //         //@ts-expect-error, incorrect tag name
    //         b: st.object({
    //             tag: st.asLiteral(TagType, "Incorrect Key"),
    //         }),

    //         //@ts-expect-error, using raw string type
    //         c: st.object({ tag: TagType }),

    //         //@ts-expect-error, needs to have a tag
    //         d: st.object({}),

    //         //@ts-expect-error, needs to be correct tag name
    //         e: st.object({
    //             type: st.asLiteral(TagType, "e"),
    //         }),
    //     });
    // // };

    it("types to be expected", () => {
        const TagType = st.string(st.u8());
        const serializer = st.objectUnion(TagType, "type", {
            data: st.object({
                type: st.asLiteral(TagType, "data"),
                data: st.bytes(st.u16()),
            }),
            id: st.object({
                type: st.asLiteral(TagType, "id"),
                id: st.u32(),
            }),
        });

        type Expected = st.Serializer<
            { type: "data"; data: Uint8Array<ArrayBufferLike> } | { type: "id"; id: number }
        >;
        expectTypeOf(serializer).toEqualTypeOf<Expected>();
    });

    it("Works with a tag using st.literal", () => {
        const asciiByte = st.asAscii(st.fixedBytes(1));
        const TagType = st.asLiteral(asciiByte, "a", "b", "C");
        st.objectUnion(TagType, "tag", {
            a: st.object({ tag: st.asLiteral(TagType, "a") }),
            b: st.object({ tag: st.asLiteral(TagType, "b") }),
            C: st.object({ tag: st.asLiteral(TagType, "C") }),
        });
    });
});
