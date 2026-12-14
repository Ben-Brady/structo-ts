import { faker } from "@faker-js/faker";
import { createBenchmark, type BenchmarkConfig } from "../lib.ts";
import { entityBson } from "./bson.ts";
import { entityHandwritten } from "./handwritten.ts";
import { entityStructo } from "./structo.ts";
import { entityMsgpack } from "./msgpack.ts";
import { entityProtobuf } from "./protobuf/protobuf.ts";
import { entityFlatbuffer } from "./flatbuf/flatbuf.ts";
import { createRNG, randInt, randIntSeeded, randRange, randRangeSeeded } from "../random.ts";

export function createEntityBenchmarks(config: BenchmarkConfig) {
    const impls = [
        entityHandwritten,
        entityStructo,
        entityFlatbuffer,
        entityProtobuf,
        entityMsgpack,
        entityBson,
    ];
    createBenchmark({
        name: "entity",
        generateData: () => generateData(100),
        impls,
        config,
    });
}

export interface Entity {
    id: number;
    type: number;
    health: number;
    position: Vec3;
    rotation: Quaternion;
}

export interface Quaternion {
    w: number;
    x: number;
    y: number;
    z: number;
}

export interface Vec3 {
    x: number;
    y: number;
    z: number;
}

export function generateData(size: number): Entity[] {
    return Array.from({ length: size }, (_, i): Entity => {
        const rng = createRNG(i);
        return {
            id: randIntSeeded(rng, 0, 2 ** 32 - 1),
            type: randIntSeeded(rng, 0, 2 ** 16 - 1),
            health: randIntSeeded(rng, 0, 2 ** 16 - 1),
            position: {
                x: randRangeSeeded(rng, -9999999, 9999999),
                y: randRangeSeeded(rng, -9999999, 9999999),
                z: randRangeSeeded(rng, -9999999, 9999999),
            },
            rotation: {
                x: randRangeSeeded(rng, -9999999, 9999999),
                y: randRangeSeeded(rng, -9999999, 9999999),
                z: randRangeSeeded(rng, -9999999, 9999999),
                w: randRangeSeeded(rng, -9999999, 9999999),
            },
        };
    });
}
