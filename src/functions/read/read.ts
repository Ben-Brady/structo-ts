import type { Serializer, ReaderContext } from "../../types.ts";
import { throwSerializationError } from "../utils.ts";

/**
 * Read a schema from a `Uint8Array`.
 *
 * You an specify where to read from offset
 *
 * ---
 *
 * ```ts
 * const data: ArrayBuffer = ...;
 * const User = st.object({
 *     name: st.string(st.u8()),
 *     age: st.u32(),
 * })
 *
 * const { name, age } = st.read(User, data)
 * ```
 *
 *
 * @param options.offset what offset to read the data from
 *
 * @throws {Error} If serialization fails, throws an error with a path to what caused the error
 *
 * @group Functions
 */
export function read<T>(
    serializer: Serializer<any, T>,
    bytes: Uint8Array,
    options?: {
        offset?: number;
        disableErrorReporting?: boolean;
    },
): T {
    const { offset = 0, disableErrorReporting } = options ?? {};
    const path: (string | number)[] = [];
    const ctx: ReaderContext = {
        offset,
        bytes,
        view: new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength),
        pushPath: disableErrorReporting
            ? () => {} //
            : (key) => path.push(key),
        popPath: disableErrorReporting
            ? () => {} //
            : () => path.pop(),
    };

    try {
        return serializer.read(ctx);
    } catch (e) {
        throwSerializationError(e, path);
    }
}
