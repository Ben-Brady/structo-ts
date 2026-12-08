import { st } from "../../index.ts";

/**
 * `st.object` is similar to a C struct without any padding, values are stored in the order defined
 *
 * ```ts
 * st.object({
 *     name: st.string(st.u32()),
 *     age: st.u8(),
 *     createdAt: st.f64(),
 * })
 * ```
 *
 * @group Containers
 */
export function object<T extends Record<string, st.Serializer<any>>>(
    definition: T,
): st.Serializer<
    { [Key in keyof T]: st.InferInput<T[Key]> },
    { [Key in keyof T]: st.InferOutput<T[Key]> }
> {
    return {
        size: computeSize(definition),
        estimateSize: (value) => {
            let total = 0;
            for (const key in definition) {
                total += st.estimateSize(definition[key], value[key]);
            }
            return total;
        },
        write: (ctx, value) => {
            for (const key in definition) {
                ctx.pushPath(key);
                definition[key].write(ctx, value[key]);
                ctx.popPath();
            }
        },
        read: (ctx) => {
            const output = {} as Record<keyof T, any>;

            for (const key in definition) {
                ctx.pushPath(key);
                output[key] = definition[key].read(ctx);
                ctx.popPath();
            }

            return output;
        },
    };
}

function computeSize(definition: Record<string, st.Serializer<any>>): number | undefined {
    let total = 0;
    for (const serializer of Object.values(definition)) {
        if (serializer.size === undefined) return undefined;
        total += serializer.size;
    }

    return total;
}
