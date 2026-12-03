import { st } from "./index.ts";

type ExpectType = <T>(actual: T) => {
    toBe: (expected: T) => void;
    toEqual: (expected: T) => void;
    toThrow: () => void;
    toMatchSnapshot?: () => void;
};

/**
 * A set of testing utils used to test custom serializers, it is used internally as well
 *
 * @param expect A jest-like expect function, this is passed in to allow use of different testing frameworks.
 */
export function createTestingUtils(expect: ExpectType) {
    function readWrite<T>(options: { serializer: st.Serializer<T>; value: NoInfer<T> }) {
        const { serializer, value } = options;
        const data = st.write(serializer, value);
        return st.read(serializer, data);
    }

    function assertEncodesAndDecodes<TIn, TOut>(options: {
        serializer: st.Serializer<TIn, TOut>;
        value: NoInfer<TIn>;
        expected?: NoInfer<TOut>;
    }) {
        const { serializer, value, expected = value } = options;

        const data = st.write(serializer, value);
        const newValue = st.read(serializer, data);
        expect(newValue).toEqual(expected as TOut);
    }

    function assertEncodesAs<TIn>(options: {
        serializer: st.Serializer<TIn, any>;
        value: NoInfer<TIn>;
        expected: number[] | Uint8Array;
    }) {
        const { serializer, value, expected } = options;
        const data = st.write(serializer, value);
        const bytes = Array.from(new Uint8Array(data));
        expect(bytes).toEqual(Array.from(expected));
    }

    function assertDecodesFrom<TOut>(options: {
        serializer: st.Serializer<any, TOut>;
        expected: TOut;
        data: number[] | Uint8Array;
    }) {
        const { serializer, expected, data } = options;
        const value = st.read(serializer, new Uint8Array(data));
        expect(value).toEqual(expected);
    }

    function assertSerializerSize<TIn>(options: {
        serializer: st.Serializer<TIn, any>;
        size: number | undefined;
    }) {
        const { serializer, size } = options;
        expect(serializer.size).toBe(size);
    }

    function assertEncodesAsSize<TIn>(options: {
        serializer: st.Serializer<TIn, any>;
        value: NoInfer<TIn>;
        size: number;
    }) {
        const { serializer, value, size } = options;
        const data = st.write(serializer, value);
        expect(data.byteLength).toBe(size);
    }

    function assertEncodeThrows<TIn>(options: {
        serializer: st.Serializer<TIn, any>; //
        value: any;
    }) {
        const { serializer, value } = options;

        expect(() => st.write(serializer, value)).toThrow();
    }

    function assertDecodeThrows(options: {
        serializer: st.Serializer<any>; //
        data: number[] | Uint8Array;
    }) {
        const { serializer, data } = options;
        expect(() => {
            st.read(serializer, new Uint8Array(data));
        }).toThrow();
    }

    function assertMatchesSnapshot<TIn>(options: {
        serializer: st.Serializer<TIn, any>;
        value: NoInfer<TIn>;
    }) {
        const { serializer, value } = options;

        const data = st.write(serializer, value).buffer;
        const result = expect(data);
        if (!result.toMatchSnapshot) {
            throw new Error("Snapshot testing not supported on expect used");
        }
        result.toMatchSnapshot();
    }

    return {
        readWrite,
        assertDecodesFrom,
        assertEncodesAndDecodes,
        assertEncodesAs,
        assertEncodesAsSize,
        assertSerializerSize,
        assertMatchesSnapshot,
        assertDecodeThrows,
        assertEncodeThrows,
    };
}
