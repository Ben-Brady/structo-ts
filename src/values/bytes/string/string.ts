import { st } from "../../../index.ts";
import { fastString } from "./fastString.ts";
import { varintString } from "./varintString.ts";

/**
 * `st.string` stores string data by writing/reading the length and then reading that many bytes of UTF-8 data.
 *
 * It switches between two different implementations, depending on if your using a varint for the length.
 * The non-varint version is called `fastString` and the varint version is called `varintString`.
 *
 * Note: The length stored is the byte length, not string length
 *
 *
 * ---
 * ```ts
 * const User = st.object({
 *     username: st.string(st.u32())
 * })
 * ```
 *
 *
 * @group String / Bytes
 */
export function string(length: st.Serializer<number>): st.Serializer<string> {
    if (length.size !== undefined) {
        return fastString(length);
    } else {
        return varintString(length);
    }
}
