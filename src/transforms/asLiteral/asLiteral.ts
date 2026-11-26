import { st } from "../../index.ts";

/**
 * Will throw an error if the value isn't in the possible values, uses `===` equality.
 *
 * ---
 *
 * ```ts
 * const header = st.object({
 *     version: st.asLiteral(st.u32(), 2026)
 *     version: st.asLiteral(st.u32(), 2022, 2025, 2026)
 *     // spread array syntax
 *     version: st.asLiteral(st.u32(), ...[2022, 2025, 2026])
 * })
 * ```
 *
 * @group Transforms
 */
export function asLiteral<TType, const TLiteral extends TType>(
    type: st.Serializer<TType>,
    ...values: TLiteral[]
): st.Serializer<TLiteral> {
    return st.encodeAs(type, {
        encode: (value: TLiteral) => {
            if (!values.includes(value)) throw new Error(`Invalid literal value: ${value}`);
            return value as TType;
        },
        decode: (value: TType) => {
            if (!(values as unknown as TType[]).includes(value))
                throw new Error(`Invalid literal value: ${value}`);
            return value as TLiteral;
        },
    });
}

/**
 * @deprecated renamed to `st.asLiteral`
 * @hidden
*/
export const literal = asLiteral;
