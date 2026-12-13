/**
 * Investigating whether or not to add a `ctx.unsafe` flag to disable redundant checks and error reporting
 */

import { bench, boxplot, run, summary } from "mitata";
import { faker } from "@faker-js/faker";
import { st } from "../../../../src/index.ts";

import * as unsafe from "./unsafe.ts";

const generateData = (length: number) =>
    Array.from(
        { length },
        () =>
            ({
                audioFormat: faker.number.int(2 ** 16 - 1),
                channels: faker.number.int(2 ** 16 - 1),
                frequency: faker.number.int(2 ** 32 - 1),
                bytePerSecond: faker.number.int(2 ** 32 - 1),
                bytePerBlock: faker.number.int(2 ** 16 - 1),
                bitsPerSample: faker.number.int(2 ** 16 - 1),
            }) satisfies Metadata,
    );

type Metadata = {
    audioFormat: number;
    channels: number;
    frequency: number;
    bytePerSecond: number;
    bytePerBlock: number;
    bitsPerSample: number;
};

function runTest(data: Metadata[], type: st.Serializer<Metadata[]>) {
    st.write(type, data, {});
}

summary(() => {
    boxplot(() => {
        bench(`regular [$size]`, function* (state: any) {
            const data = generateData(state.get("size"));
            const WavMetadata = st.object({
                audioFormat: st.u16(),
                channels: st.u16(),
                frequency: st.u32(),
                bytePerSecond: st.u32(),
                bytePerBlock: st.u16(),
                bitsPerSample: st.u16(),
            });
            const serializer = st.array(st.u32(), WavMetadata);

            yield {
                [0]() {
                    return [...data.map((v) => ({ ...v }))];
                },
                [1]() {
                    return serializer;
                },

                bench(data: any, serializer: any) {
                    runTest(data, serializer);
                },
            };
        })
            .baseline(true)
            .range("size", 5, 5000, 10)
            .gc("inner");
        bench(`unsafe(object) [$size]`, function* (state: any) {
            const data = generateData(state.get("size"));
            const serializer = st.array(
                st.u32(),
                unsafe.object(true, {
                    audioFormat: st.u16(),
                    channels: st.u16(),
                    frequency: st.u32(),
                    bytePerSecond: st.u32(),
                    bytePerBlock: st.u16(),
                    bitsPerSample: st.u16(),
                }),
            );

            yield {
                [0]() {
                    return [...data];
                },
                [1]() {
                    return serializer;
                },

                bench(data: any, serializer: any) {
                    runTest(data, serializer);
                },
            };
        })
            .range("size", 5, 5000, 10)
            .gc("inner");
        bench(`unsafe(array) [$size]`, function* (state: any) {
            const data = generateData(state.get("size"));
            const WavMetadata = st.object({
                audioFormat: st.u16(),
                channels: st.u16(),
                frequency: st.u32(),
                bytePerSecond: st.u32(),
                bytePerBlock: st.u16(),
                bitsPerSample: st.u16(),
            });

            const serializer = unsafe.array(st.u32(), WavMetadata, true);

            yield {
                [0]() {
                    return [...data];
                },
                [1]() {
                    return serializer;
                },

                bench(data: any, serializer: any) {
                    runTest(data, serializer);
                },
            };
        })
            .range("size", 5, 5000, 10)
            .gc("inner");
        bench(`unsafe(numbers) [$size]`, function* (state: any) {
            const data = generateData(state.get("size"));
            const WavMetadata = st.object({
                audioFormat: unsafe.u16("little", true),
                channels: unsafe.u16("little", true),
                frequency: unsafe.u32("little", true),
                bytePerSecond: unsafe.u32("little", true),
                bytePerBlock: unsafe.u16("little", true),
                bitsPerSample: unsafe.u16("little", true),
            });
            const serializer = st.array(st.u32(), WavMetadata);

            yield {
                [0]() {
                    return [...data];
                },
                [1]() {
                    return serializer;
                },

                bench(data: any, serializer: any) {
                    runTest(data, serializer);
                },
            };
        })
            .range("size", 5, 5000, 10)
            .gc("inner");
        bench(`unsafe(array+object+numbers) [$size]`, function* (state: any) {
            const data = generateData(state.get("size"));
            const WavMetadata = unsafe.object(true, {
                audioFormat: st.u16(),
                channels: st.u16(),
                frequency: st.u32(),
                bytePerSecond: st.u32(),
                bytePerBlock: st.u16(),
                bitsPerSample: st.u16(),
            });
            const serializer = unsafe.array(st.u32(), WavMetadata, true);

            yield {
                [0]() {
                    return [...data.map((v) => ({ ...v }))];
                },

                [1]() {
                    return serializer;
                },

                bench(data: any, serializer: any) {
                    runTest(data, serializer);
                },
            };
        })
            .range("size", 5, 5000, 10)
            .gc("inner");
    });
});
run();
