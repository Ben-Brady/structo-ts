import { st } from "../../index.ts";

/**
 * Lets you convert a string enum into another value when writing, useful for storing into a single byte.
 *
 * ---
 * ```ts
 * st.asStringEnum(st.u8(), {
 *     member: 0,
 *     helper: 1,
 *     moderator: 2,
 *     admin: 3,
 * })
 * ```
 *
 * @group Transforms
 */
export function asStringEnum<TString extends string, TValue extends PropertyKey>(
    type: st.Serializer<TValue>,
    table: Record<TString, TValue>,
): st.Serializer<TString> {
    const inverseTable = {} as Record<TValue, TString>;
    for (const key in table) inverseTable[table[key]] = key;

    return st.encodeAs(type, {
        decode: (value) => inverseTable[value],
        encode: (value) => table[value],
    });
}
