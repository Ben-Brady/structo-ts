import { st } from "../../index.ts";

/**
 * `st.exhaustiveArray` does not store it's size, instead reading until the end of the `ArrayBuffer`
 *
 * This means it be the last property as it's overwrite anything afterwards
 *
 * ---
 *
 * ```ts
 * st.exhaustiveArray(st.string(st.u8()))
 * ```
 *
 * @group Containers
 */
export function exhaustiveArray<TIn, TOut>(
    type: st.Serializer<TIn, TOut>,
): st.Serializer<TIn[], TOut[]> {
    return {
        estimateSize: (value) => {
            if (type.size) {
                return value.length * type.size;
            }

            if (type.estimateSize) {
                return value //
                    .reduce((total, v) => total + type.estimateSize!(v), 0);
            }

            return 0;
        },
        read: (ctx) => {
            let arr: TOut[] = [];

            while (ctx.offset < ctx.view.byteLength) {
                ctx.pushPath(arr.length - 1);
                arr.push(type.read(ctx));
                ctx.popPath();
            }
            return arr;
        },
        write: (ctx, value) => {
            for (let i = 0; i < value.length; i++) {
                ctx.pushPath(i);
                type.write(ctx, value[i]);
                ctx.popPath();
            }
        },
    };
}
