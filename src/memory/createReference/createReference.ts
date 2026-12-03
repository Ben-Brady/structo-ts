import type { st } from "../../index.ts";

/**
 * createReference lets you defer writing a value until later, useful for lengths and sizes
 *
 * It's not recommended to use this unless you have to for an existing specification
 *
 * ---
 * ```
 * const length = st.createReference<number>()
 * st.object({
 *   length: length.pointer(st.u32()),
 *   type: st.u8(),
 *   data: st.bytes(length.deref())
 * })
 * ```
 *
 * @group Memory
 */
export function createReference<TIn, TOut = TIn>() {
    const readStack: TOut[] = [];
    const writeStack: {
        offset: number;
        serializer: st.Serializer<TIn, TOut>;
    }[] = [];

    /**
     * When reading: reads the value normal and saves it for later
     *
     * When writing: noop, it is written by deref
     *
     * ---
     * ```
     * const length = st.createReference<number>()
     * st.object({
     *   length: length.pointer(st.u32()),
     *   type: st.u8(),
     *   data: st.bytes(length.deref())
     * })
     * ```
     */
    function pointer(serializer: st.Serializer<TIn, TOut>): st.Serializer<TIn, TOut> {
        const size = serializer.size;
        if (size === undefined) throw new Error("Serializer must be sized");

        return {
            size,
            read: (ctx) => {
                const value = serializer.read(ctx);
                readStack.push(value);
                return value;
            },
            write: (ctx, value) => {
                writeStack.push({
                    offset: ctx.offset,
                    serializer,
                });
                ctx.offset += size;
                return value;
            },
        };
    }

    /**
     * When reading: reads the value stored in pointer
     *
     * When writing: saves the value into the position specified by pointer
     *
     * ---
     * ```
     * const length = st.createReference<number>()
     * st.object({
     *   length: length.pointer(st.u32()),
     *   type: st.u8(),
     *   data: st.bytes(length.deref())
     * })
     * ```
     */
    function deref(): st.Serializer<TIn, TOut> {
        return {
            size: 0,
            read: () => {
                if (readStack.length === 0) throw new Error("Read Stack Empty");
                return readStack.pop()!;
            },
            write: (ctx, value) => {
                if (writeStack.length === 0) throw new Error("Write Stack is emtpy");

                const { offset, serializer } = writeStack.pop()!;
                const start = ctx.offset;
                ctx.offset = offset;
                serializer.write(ctx, value);
                ctx.offset = start;
            },
        };
    }

    return { pointer, deref };
}
