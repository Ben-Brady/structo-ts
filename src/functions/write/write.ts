import type { Serializer, WriterContext } from "../../types.ts";
import { throwSerializationError } from "../utils.ts";

/**
 * The options used for `write`
 *
 * @group Functions
 */
export interface WriteOptions {
    /**
     * The amount of space to allocate in advance
     *
     * This is overriden if the full size is statically known
     */
    initialSize?: number;

    /**
     * Disable error reporting
     *
     * This can be useful to gain a small amount of performance
     */
    disableErrorReporting?: boolean;
}

/**
 * Writes a schema into a newly allocated `Uint8Array`.
 *
 * ---
 *
 * ```ts
 * const User = st.object({
 *     name: st.string(st.u8()),
 *     age: st.u32(),
 * })
 *
 * const data = st.write(User, {
 *     name: "nnilky",
 *     age: 26,
 * })
 * ```
 *
 * @throws {Error} If serialization fails, throws an error with a path to what caused the error
 *
 * @group Functions
 */

export function write<T>(
    serializer: Serializer<T, any>,
    value: NoInfer<T>,
    options?: WriteOptions,
): Uint8Array {
    let initialSize = options?.initialSize ?? serializer.size ?? serializer.estimateSize?.(value);
    if (Number.isNaN(initialSize)) {
        if (Number.isNaN(options?.initialSize)) {
            console.error("Got NaN from initialSize");
        }
        if (Number.isNaN(serializer.size)) {
            console.error("Got NaN from serializer.size");
        }
        if (Number.isNaN(serializer.estimateSize?.(value))) {
            console.error("Got NaN from serializer.estimateSize");
        }

        initialSize = 0;
    }

    const path: (string | number)[] = [];
    const scratch = acquireScratch(initialSize || 4096);
    const [buffer, bytes, view] = scratch;

    const ctx: WriterContext = {
        offset: 0,
        bytes,
        view,
        pushPath: options?.disableErrorReporting
            ? () => {} //
            : (key) => path.push(key),
        popPath: options?.disableErrorReporting
            ? () => {} //
            : () => path.pop(),

        reserve: (length: number) => {
            if (length <= 0) return;
            while (ctx.offset + length > buffer.byteLength) {
                buffer.resize(buffer.byteLength << 1);
            }
        },
    };

    try {
        serializer.write(ctx, value);
    } catch (err) {
        throwSerializationError(err, path);
    } finally {
        releaseScratch(scratch);
    }

    return ctx.bytes.slice(0, ctx.offset);
}

// We need to do this to allow nested st.writes for utilities such as st.asType
// Otherwise you get weird bugs where it's writing data incorrectly and it's hard to understand why
type Scratch = [buffer: ArrayBuffer, bytes: Uint8Array, view: DataView];
const scratches: Scratch[] = [];

function acquireScratch(byteLength: number) {
    if (scratches.length === 0) {
        const buffer = new ArrayBuffer(4096, { maxByteLength: 1024 * 1024 * 512 });
        const bytes = new Uint8Array(buffer);
        const view = new DataView(buffer);
        scratches.push([buffer, bytes, view]);
    }
    const scratch = scratches.pop()!;

    const buffer = scratch[0];
    const oldSize = buffer.byteLength;
    buffer.resize(byteLength);
    new Uint8Array(buffer, 0, Math.min(oldSize, byteLength)).fill(0);
    return scratch;
}

function releaseScratch(scratch: Scratch) {
    scratches.push(scratch);
}
