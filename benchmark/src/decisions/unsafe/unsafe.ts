import { st } from "../../../../src/index.ts";

export function object<T extends Record<string, st.Serializer<any>>>(
    unsafe: boolean,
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
                if (!unsafe) ctx.pushPath(key);
                definition[key].write(ctx, value[key]);
                if (!unsafe) ctx.popPath();
            }
        },
        read: (ctx) => {
            const output = {} as Record<keyof T, any>;

            for (const key in definition) {
                if (!unsafe) ctx.pushPath(key);
                output[key] = definition[key].read(ctx);
                if (!unsafe) ctx.popPath();
            }

            return output;
        },
    };
}

export function array<TIn, TOut>(
    length: st.Serializer<number>,
    type: st.Serializer<TIn, TOut>,
    unsafe: boolean,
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
                if (!unsafe) ctx.pushPath(i);
                type.write(ctx, value[i]);
                if (!unsafe) ctx.popPath();
            }
        },
        read: (ctx) => {
            const size = length.read(ctx);
            const arr = new Array(size);
            for (let i = 0; i < size; i++) {
                arr[i] = type.read(ctx);
            }
            return arr;
        },
    };
}

export function u16(endian: "little" | "big" = "little", unsafe: boolean): st.Serializer<number> {
    const littleEndian = endian === "little";
    return {
        size: 2,
        write: (ctx, value) => {
            ctx.reserve(2);
            ctx.view.setUint16(ctx.offset, value, littleEndian);
            ctx.offset += 2;
        },
        read: (ctx) => {
            const value = ctx.view.getUint16(ctx.offset, littleEndian);
            ctx.offset += 2;
            return value;
        },
    };
}

export function u32(endian: "little" | "big" = "little", unsafe: boolean): st.Serializer<number> {
    const littleEndian = endian === "little";
    return {
        size: 4,
        write: (ctx, value) => {
            ctx.reserve(4);
            ctx.view.setUint32(ctx.offset, value, littleEndian);
            ctx.offset += 4;
        },
        read: (ctx) => {
            const value = ctx.view.getUint32(ctx.offset, littleEndian);
            ctx.offset += 4;
            return value;
        },
    };
}
