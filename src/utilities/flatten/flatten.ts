import { st } from "../../index.ts";

function _flatten(
    ...serializers: st.Serializer<Record<string, any>>[]
): st.Serializer<Record<string, any>> {
    return {
        estimateSize(value) {
            return serializers.reduce((total, s) => total + st.estimateSize(s, value), 0);
        },
        read(ctx) {
            let output = {};
            for (const s of serializers) {
                Object.assign(output, s.read(ctx));
            }
            return output;
        },
        write(ctx, value) {
            for (const s of serializers) {
                s.write(ctx, value);
            }
        },
    };
}

// Function overloads

export function flatten<
    T1 extends Record<string, any>, //
>(s1: st.Serializer<T1>): st.Serializer<T1>;
export function flatten<
    T1 extends Record<string, any>, //
    T2 extends Record<string, any>,
>(
    s1: st.Serializer<T1>, //
    s2: st.Serializer<T2>,
): st.Serializer<T1 & T2>; //
export function flatten<
    T1 extends Record<string, any>, //
    T2 extends Record<string, any>,
    T3 extends Record<string, any>,
>(
    s1: st.Serializer<T1>, //
    s2: st.Serializer<T2>,
    s3: st.Serializer<T3>,
): st.Serializer<T1 & T2 & T3>; //
export function flatten<
    T1 extends Record<string, any>, //
    T2 extends Record<string, any>,
    T3 extends Record<string, any>,
    T4 extends Record<string, any>,
>(
    s1: st.Serializer<T1>, //
    s2: st.Serializer<T2>,
    s3: st.Serializer<T3>,
    s4: st.Serializer<T4>,
): st.Serializer<T1 & T2 & T3 & T4>; //
export function flatten<
    T1 extends Record<string, any>,
    T2 extends Record<string, any>,
    T3 extends Record<string, any>,
    T4 extends Record<string, any>,
    T5 extends Record<string, any>,
>(
    s1: st.Serializer<T1>,
    s2: st.Serializer<T2>,
    s3: st.Serializer<T3>,
    s4: st.Serializer<T4>,
    s5: st.Serializer<T5>,
): st.Serializer<T1 & T2 & T3 & T4 & T5>;
export function flatten<
    T1 extends Record<string, any>,
    T2 extends Record<string, any>,
    T3 extends Record<string, any>,
    T4 extends Record<string, any>,
    T5 extends Record<string, any>,
    T6 extends Record<string, any>,
>(
    s1: st.Serializer<T1>,
    s2: st.Serializer<T2>,
    s3: st.Serializer<T3>,
    s4: st.Serializer<T4>,
    s5: st.Serializer<T5>,
    s6: st.Serializer<T6>,
): st.Serializer<T1 & T2 & T3 & T4 & T5 & T6>;

export function flatten(
    ...serializers: st.Serializer<Record<string, any>>[]
): st.Serializer<Record<string, any>> {
    return _flatten(...serializers);
}
