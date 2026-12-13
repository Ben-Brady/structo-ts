import type { WriterContext, Serializer } from "../../types.ts";
import { throwSerializationError } from "../utils.ts";

/**
 * The options used for `writeInto`
 *
 * @group Functions
 */
export interface WriteIntoOptions {
    /**
     * The offset to write from
     */
    offset?: number;

    /**
     * Disable error reporting
     */
    disabledErrorReporting?: boolean;
}

/**
 * Writes data into an existing `Uint8Array`, this is used to edit existing data without a copy.
 *
 * Additionally, it can be used to reduce garbage collection by reusing a buffer.
 *
 * ---
 *
 * ```ts
 * const User = st.object({
 *     name: st.asAscii(st.fixedBytes(16)),
 *     age: st.u32(),
 * })
 *
 * const buffer = new ArrayBuffer(32);
 * let offset = 0;
 * offset += st.writeInto(buffer, offset, User, {
 *     name: "nnilky",
 *     age: 26
 * })
 * offset += st.writeInto(buffer, offset, User, {
 *     name: "nnilky",
 *     age: 26
 * })
 * ```
 *
 * @returns {numbers} The number of bytes written
 *
 * @group Functions
 */
export function writeInto<T>(
    bytes: Uint8Array,
    serializer: Serializer<T, any>,
    value: NoInfer<T>,
    options?: WriteIntoOptions,
): number {
    const { offset = 0, disabledErrorReporting } = options ?? {};
    const path: (string | number)[] = [];

    let ctx: WriterContext = {
        offset,
        bytes,
        view: new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength),
        pushPath: disabledErrorReporting
            ? () => {} //
            : (key) => path.push(key),
        popPath: disabledErrorReporting
            ? () => {} //
            : () => path.pop(),
        reserve: () => {},
    };

    try {
        serializer.write(ctx, value);
    } catch (err) {
        throwSerializationError(err, path);
    }

    return ctx.offset - offset;
}
