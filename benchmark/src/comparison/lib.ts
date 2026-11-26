import { bench, boxplot, group, run, summary } from "mitata";
import * as fs from "node:fs/promises";
import { createChart } from "./chart.ts";
import path from "node:path";

export type EncoderImplementation<T> = {
    name: string;
    baseline?: boolean;
    encode: (value: T) => Uint8Array;
    decode: (bytes: Uint8Array) => T;
};

let writeBenchmarks: (() => void)[] = [];
let readBenchmarks: (() => void)[] = [];
export async function generateBenchmarkChart(callback: () => void) {
    callback();
    let json = "";
    await run({
        format: { json: { samples: false } },
        print: (v) => (json = v),
    });

    const data = JSON.parse(json) as MitiatiaJSON;
    let name = data.layout.map((v) => v.name).find((v) => v)!;
    const runs = data.benchmarks.flatMap((v) => v.runs);
    const buffer = await createChart(name, runs);
    const filename = `graphs/${name}.png`;
    await fs.mkdir(path.dirname(filename), { recursive: true });
    await fs.writeFile(filename, buffer);
}

export async function startBenchmarks() {
    for (const func of writeBenchmarks) {
        await generateBenchmarkChart(func);
    }
    for (const func of readBenchmarks) {
        await generateBenchmarkChart(func);
    }
}

export interface BenchmarkConfig {
    compact?: boolean;
    boxplot?: boolean;
}

export function createBenchmark<T>(options: {
    name: string;
    dataset: T;
    implementations: EncoderImplementation<T>[];
    config?: BenchmarkConfig;
}) {
    const { name, dataset, implementations, config } = options;
    const { compact = false } = config ?? {};

    for (const { encode, decode } of implementations) {
        const firstVersion = encode(dataset);
        const secondVersion = encode(decode(firstVersion));
        if (!bytesEqual(firstVersion, secondVersion)) {
            // console.log(decode(firstVersion)[0]);
            // console.log(decode(secondVersion)[0]);
            // throw new Error(`Did not match for benchmark "${name}"`);
        }
    }

    writeBenchmarks.push(() => {
        group(`writing/${name}`, () => {
            summary(() => {
                boxplot(() => {
                    for (const implementation of implementations) {
                        const { encode } = implementation;
                        const baseline = implementation.baseline === true;
                        bench(`${implementation.name}`, () => encode(dataset))
                            .compact(compact)
                            .baseline(baseline);
                    }
                });
            });
        });
    });

    readBenchmarks.push(() => {
        group(`reading/${name}`, () => {
            summary(() => {
                boxplot(() => {
                    for (const implementation of implementations) {
                        const { encode, decode } = implementation;
                        const data = encode(dataset);
                        const baseline = implementation.baseline === true;
                        bench(`${implementation.name}`, () => decode(data))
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
