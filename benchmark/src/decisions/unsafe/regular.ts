import { st } from "../../../../src/index.ts";

export function object<T extends Record<string, st.Serializer<any>>>(
    definition: T,
): st.Serializer<
    { [Key in keyof T]: st.InferInput<T[Key]> },
    { [Key in keyof T]: st.InferInput<T[Key]> }
> {
    return {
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

export function array<TIn, TOut>(
    length: st.Serializer<number>,
    type: st.Serializer<TIn, TOut>,
): st.Serializer<TIn[], TOut[]> {
    return {
        estimateSize: (value) => {
            const lengthSize = st.estimateSize(length, value.length);
            if (type.size) {
                const contentSize = value.length * type.size;
                return lengthSize + contentSize;
            } else if (type.estimateSize) {
                let contentSize = 0;
                for (const element of value) {
                    contentSize += type.estimateSize(element);
                }
                return lengthSize + contentSize;
            } else {
                return lengthSize;
            }
        },
        write: (ctx, value) => {
            length.write(ctx, value.length);
            for (let i = 0; i < value.length; i++) {
                ctx.pushPath(i);
                type.write(ctx, value[i]);
                ctx.popPath();
            }
        },
        read: (ctx) => {
            const size = length.read(ctx);
            const arr = new Array(size);
            for (let i = 0; i < size; i++) {
                ctx.pushPath(i);
                arr[i] = type.read(ctx);
                ctx.popPath();
            }
            return arr;
        },
    };
}
