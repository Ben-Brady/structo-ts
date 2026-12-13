import { st } from "../../index.ts";

type Prettify<T> = { [K in keyof T]: T[K] } & {};
type NoUndefinedField<T> = { [P in keyof T]-?: NoUndefinedField<NonNullable<T[P]>> };
type OmitNever<T> = { [K in keyof T as T[K] extends never ? never : K]: T[K] };
type RemoveUndefined<T> = Prettify<OmitNever<NoUndefinedField<T>>>;
/**
 * `st.object` is similar to a C struct without any padding, values are stored in the order defined
 *
 * Additionally, any type that is null/undefined is non-required for the type for instance `st.padding) is omitted from the type.
 *
 * ---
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
    RemoveUndefined<{ [Key in keyof T]: st.InferInput<T[Key]> }>,
    RemoveUndefined<{ [Key in keyof T]: st.InferInput<T[Key]> }>
> {
    let size: number | undefined = 0;
    for (const serializer of Object.values(definition)) {
        if (serializer.size === undefined) {
            size = undefined;
            break;
        }
        size += serializer.size;
    }

    return {
        size,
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

            return output as any;
        },
    };
}
