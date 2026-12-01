/**
 * @group Types
 */
export type Serializer<TIn, TOut = TIn> = {
    write: (ctx: WriterContext, value: TIn) => void;
    read: (ctx: ReaderContext) => TOut;

    /**
     * When this is set, the type has a statically known size
     *
     * This can be used to preallocate
     */
    size?: number | undefined;

    /**
     * Estimate the size of writing a value, its better to over-estimate than underestimate
     */
    estimateSize?: (value: TIn) => number;
};

/**
 * @group Types
 */
export interface ReaderContext {
    /** The current offset into `bytes` */
    offset: number;
    /** A DataView of the underlying buffer */
    view: DataView;
    /** A Uint8Array of the underlying buffer */
    bytes: Uint8Array;

    /**
     * Pushes the current index/key to the context for error reporting, supports both number and string indexes
     *
     * Using this API is optional, but provides a better experience when errors occur
     *
     * ---
     *
     * ```ts
     * ctx.pushPath(index)
     * type.write(ctx, value[i]);
     * ctx.popPath()
     * ```
     */
    pushPath(key: string | number): void;
    /**
     * Pops the current key for error reporting, see `pushPath` for details
     *
     * ---
     *
     * ```ts
     * ctx.pushPath(index)
     * type.write(ctx, value[i]);
     * ctx.popPath()
     * ```
     */
    popPath(): void;
}

/**
 * @group Types
 */
export interface WriterContext extends ReaderContext {
    /**
     * Ensure that there are `length` number of bytes ahead of the current offset
     *
     * It won't allocate more data if there is that number of bytes already available,
     * this means that you can optimistically reserve
     *
     * ```ts
     * ctx.reserve(4)
     * ctx.view.setInt32(ctx.offset, value);
     * ```
     *
     * Repeated calls do nothing unless you increase the offset
     *
     * ```ts
     * ctx.reserve(16)
     * ctx.reserve(16) // does nothing
     * ```
     *
     */
    reserve: (length: number) => void;
}

/**
 * Infers the input type to a serializer
 *
 * ---
 *
 * ```ts
 * const User = st.object({
 *     username: st.string(st.u32()),
 *     createdAt: st.u64BigInt(),
 * })
 *
 * type User = st.Infer<typeof User>
 * // expands to
 * type User = {
 *     username: string,
 *     age: bigint,
 * }
 * ```
 *
 * @group Types
 */
export type InferInput<T extends Serializer<any>> = T extends Serializer<infer V, any> ? V : never;

/**
 * @group Types
 */
export type InferOutput<T extends Serializer<any>> = T extends Serializer<any, infer V> ? V : never;

/**
 * Allows to infer the type of a serializer
 *
 * ---
 *
 * ```ts
 * const User = st.object({
 *     username: st.string(st.u32()),
 *     createdAt: st.u64BigInt(),
 * })
 *
 * type User = st.Infer<typeof User>
 * // expands to
 * type User = {
 *     username: string,
 *     age: bigint,
 * }
 * ```
 *
 * @group Types
 */
export type Infer<T extends Serializer<any>> =
    InferInput<T> extends InferOutput<T> ? InferInput<T> : never;
