import { bench, boxplot, group, run, summary } from "mitata";
import * as fs from "node:fs/promises";
import path from "node:path";

export type EncoderImplementation<T> = {
    name: string;
    baseline?: boolean;
    encode: (value: T) => Uint8Array;
    decode: (bytes: Uint8Array) => T;
};

const JSON_FOLDER = path.join(import.meta.dirname, "./graphs");
let writeBenchmarks: (() => void)[] = [];
let readBenchmarks: (() => void)[] = [];
export async function generateBenchmarkChartData(callback: () => void) {
    callback();
    let json = "";
    await run({
        format: { json: { samples: false } },
        print: (v) => (json = v),
    });

    const data = JSON.parse(json) as MitiatiaJSON;
    let name = data.layout.map((v) => v.name).find((v) => v)!;
    const runs = data.benchmarks.flatMap((v) => v.runs);
    const filename = path.join(JSON_FOLDER, `${name}.json`);
    console.log(`Generating graph for ${name}`);
    await fs.mkdir(path.dirname(filename), { recursive: true });
    await fs.writeFile(filename, JSON.stringify(runs));
}

export async function runBenchmarks() {
    for (const func of writeBenchmarks) {
        func();
    }
    for (const func of readBenchmarks) {
        func();
    }
    await run();
}

export async function outputBenchmarksToJson() {
    for (const func of writeBenchmarks) {
        await generateBenchmarkChartData(func);
    }
    for (const func of readBenchmarks) {
        await generateBenchmarkChartData(func);
    }
}

export interface BenchmarkConfig {
    compact?: boolean;
    boxplot?: boolean;
}

export function createBenchmark<T>(options: {
    name: string;
    generateData: () => T;
    impls: EncoderImplementation<T>[];
    config?: BenchmarkConfig;
}) {
    const { name, generateData, impls, config } = options;
    const { compact = false } = config ?? {};

    for (const { encode, decode } of impls) {
        const dataset = generateData();
        const firstVersion = encode(dataset);
        const secondVersion = encode(decode(firstVersion));
        if (!bytesEqual(firstVersion, secondVersion)) {
            throw new Error(`Did not match for benchmark "${name}"`);
        }
    }

    writeBenchmarks.push(() => {
        group(`writing ${name}`, () => {
            summary(() => {
                boxplot(() => {
                    for (const implementation of impls) {
                        const { encode } = implementation;
                        const baseline = implementation.baseline === true;
                        bench(`${implementation.name}`, function* () {
                            yield {
                                [0]: generateData,
                                bench(data: ReturnType<typeof generateData>) {
                                    return encode(data);
                                },
                            };
                        })
                            .compact(compact)
                            .baseline(baseline);
                    }
                });
            });
        });
    });

    readBenchmarks.push(() => {
        group(`reading ${name}`, () => {
            summary(() => {
                boxplot(() => {
                    for (const implementation of impls) {
                        const { encode, decode } = implementation;
                        const baseline = implementation.baseline === true;
                        bench(`${implementation.name}`, function* () {
                            yield {
                                [0]: () => encode(generateData()),
                                bench(data: Uint8Array) {
                                    return decode(data);
                                },
                            };
                        })
                            .compact(compact)
                            .baseline(baseline);
                    }
                });
            });
        });
    });
}

const bytesEqual = (a: Uint8Array, b: Uint8Array) => {
    if (a.byteLength !== b.byteLength) return false;

    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
    }

    return true;
};

interface MitiatiaJSON {
    layout: { name: null | string }[];
    benchmarks: {
        alias: string;
        group: number;
        baseline: boolean;
        runs: MitiatiaRun[];
    }[];
}

export interface MitiatiaRun {
    name: string;
    stats: {
        min: number;
        max: number;
        p25: number;
        p50: number;
        p75: number;
        p99: number;
        p999: number;
        avg: number;
        ticks: number;
        heap: {
            _: number;
            total: number;
            min: number;
            max: number;
            avg: number;
        };
    };
}
