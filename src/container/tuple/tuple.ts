import { st } from "../../index.js";

/**
 * A tuple of multiple types, stored using a typescript tuple
 *
 * ---
 *
 * ```ts
 * st.tuple(st.u32(), st.string(st.u8()))
 * // st.Serializer<[number, string]>
 * ```
 */
export const tuple = <const T extends st.Serializer<any>[]>(
    ...types: T
): st.Serializer<
    [...{ [K in keyof T]: st.InferInput<T[K]> }],
    [...{ [K in keyof T]: st.InferInput<T[K]> }]
> => ({
    estimateSize(value) {
        let total = 0;
        for (let i = 0; i < types.length; i++) {
            total += st.estimateSize(types[i], value[i]);
        }
        return total;
    },
    read(ctx) {
        const output = [];
        for (let i = 0; i < types.length; i++) {
            output.push(types[i].read(ctx));
        }
        return output as any;
    },
    write(ctx, value) {
        for (let i = 0; i < value.length; i++) {
            types[i].write(ctx, value[i]);
        }
    },
});
