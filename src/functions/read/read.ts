import type { Serializer, ReaderContext } from "../../types.ts";
import { throwSerializationError } from "../utils.ts";

/**
 * The options used for `st.read`
 *
 * @group Functions
 */
export interface ReadOptions {
    /**
     * The offset to read into the buffer from
     */
    offset?: number;

    /**
     * Disable error reporting
     *
     * This can be useful to gain a small amount of performance
     */
    disableErrorReporting?: boolean;
}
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
 * @param offset what offset to read the data from
 *
 * @throws {Error} If serialization fails, throws an error with a path to what caused the error
 *
 * @group Functions
 */
export function read<T>(
    serializer: Serializer<any, T>,
    bytes: Uint8Array,
    options?: ReadOptions,
): T {
    return readSize(serializer, bytes, options)[1];
}

export function readSize<T>(
    serializer: Serializer<any, T>,
    bytes: Uint8Array,
    options?: ReadOptions,
): [number, T] {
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
        const value = serializer.read(ctx);
        const size = ctx.offset - offset;
        return [size, value];
    } catch (e) {
        throwSerializationError(e, path);
    }
}
