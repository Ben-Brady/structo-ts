import { st } from "../../index.ts";

type ValueOf<T extends Record<PropertyKey, any>> = T[keyof T];

/**
 * `st.objectUnion` is a union type, that stores the tag in the key of an object.
 *
 * It's recommended to use this with `st.asStringEnum` for better usability.
 *
 * - The `tagType` is used to specify what to read when figuring out which variant to deecode.
 * - The `tagKey` is used when writing to figure out what variant to write with.
 * - The `variants` is a table of tags to variant.
 *
 * When writing, the variant handles writing the type
 *
 * ---
 *
 * ```ts
 * const PacketTag = st.asStringEnum(st.u8(), {
 *     0: "movement",
 *     1: "menu-action",
 * });
 *
 * const Packet = st.objectUnion(PacketTag, "tag", {
 *     "movement": st.lazy(() => MovementPacket),
 *     "menu-action": st.lazy(() => MenuActionPacket),
 * });
 *
 * const MovementPacket = st.object({
 *     tag: st.asLiteral(PacketTag, "movement"),
 *     speed: st.f32(),
 * });
 *
 * const MenuActionPacket = st.object({
 *     tag: st.asLiteral(PacketTag, "menu-action"),
 *     actionId: st.u16(),
 * });
 * ```
 *
 * @group Containers
 */
export function objectUnion<
    TVariants extends Record<TTag, st.Serializer<any>>, //
    TTag extends PropertyKey, //
>(
    tagType: st.Serializer<TTag>,
    tagKey: keyof st.Infer<TVariants[TTag]>,
    variants: TVariants,
): st.Serializer<st.Infer<ValueOf<TVariants>>> {
    return {
        estimateSize(value) {
            if (!value[tagKey]) return 0;
            return st.estimateSize(variants[value[tagKey]], value);
        },
        write: (ctx, value) => {
            const valueTag = value[tagKey] as TTag;

            const serializer = variants[valueTag];
            if (!serializer) throw new Error(`Unknown union type "${String(valueTag)}"`);

            serializer.write(ctx, value);
        },
        read: (ctx) => {
            const offset = ctx.offset;
            const valueTag = tagType.read(ctx);
            ctx.offset = offset;

            const serializer = variants[valueTag];
            if (!serializer) throw new Error(`Unknown union type "${String(valueTag)}"`);

            return serializer.read(ctx);
        },
    };
}
