import type { st } from "../../index.ts";

export interface WriteArena {
    /**
     * Writes a schema into the Arena's buffer and returns a `Uint8Array` into it.
     *
     * Compared to regular st.write, this has no advanced error reporting for performance reasons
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
    write<T>(
        serializer: st.Serializer<T, any>,
        value: NoInfer<T>,
        options?: st.WriteOptions,
    ): Uint8Array;

    /**
     * This resets the buffers used by `WriterArena.write`, breaking all the references to bytes returned by `WriterArena.write`
     */
    clear(): void;
}

/**
 * Creates a WriterArena, this is a temporary arena that is not deleted until you call `.clear`.
 *
 * This is useful for getting more performance out of frequent writes
 */
export function createWriteArena(): WriteArena {
    let buffer: ArrayBuffer;

    const ctx = {
        pushPath: () => {},
        popPath: () => {},
        reserve: (length: number) => {
            if (length <= 0) return;
            while (ctx.offset + length > buffer.byteLength) {
                buffer.resize(buffer.byteLength << 1);
            }
        },
    } as unknown as st.WriterContext;

    clear(); // Avoid duplicate code by using the clear logic to initialise
    function clear() {
        buffer = new ArrayBuffer(1024 * 128, { maxByteLength: 1024 * 1024 * 1024 * 4 });
        ctx.bytes = new Uint8Array(buffer);
        ctx.view = new DataView(buffer);
        ctx.offset = 0;
    }

    function write<T>(
        serializer: st.Serializer<T, any>,
        value: NoInfer<T>,
        options?: st.WriteOptions,
    ): Uint8Array {
        let initialSize =
            options?.initialSize ?? serializer.size ?? serializer.estimateSize?.(value);
        if (Number.isNaN(initialSize)) initialSize = 0;

        let start = ctx.offset;
        serializer.write(ctx, value);
        const output = ctx.bytes.subarray(start, ctx.offset);
        return output;
    }

    return { write, clear };
}
