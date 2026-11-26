import { faker } from "@faker-js/faker";
import { createBenchmark, type BenchmarkConfig } from "../lib.ts";
import { entityBson } from "./bson.ts";
import { entityHandwritten } from "./handwritten.ts";
import { entityStructo } from "./structo.ts";
import { entityMsgpack } from "./msgpack.ts";
import { entityProtobuf } from "./protobuf/protobuf.ts";
import { entityFlatbuffer } from "./flatbuf/flatbuf.ts";

export function createEntityBenchmarks(config: BenchmarkConfig) {
    const implementations = [
        entityHandwritten,
        entityStructo,
        entityProtobuf,
        entityFlatbuffer,
        entityMsgpack,
        entityBson,
    ];
    createBenchmark({
        name: "entity/1",
        dataset: generateData(1),
        implementations,
        config,
    });
    createBenchmark({
        name: "entity/250",
        dataset: generateData(250),
        implementations,
        config,
    });
    createBenchmark({
        name: "entity/25k",
        dataset: generateData(25_000),
        implementations,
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
        faker.seed(i);
        return {
            id: faker.number.int({ max: 2 ** 32 - 1 }),
            type: faker.number.int({ max: 2 ** 16 - 1 }),
            health: faker.number.int({ max: 2 ** 16 - 1 }),
            position: {
                x: faker.number.float({ min: -9999999, max: 9999999 }),
                y: faker.number.float({ min: -9999999, max: 9999999 }),
                z: faker.number.float({ min: -9999999, max: 9999999 }),
            },
            rotation: {
                x: faker.number.float({ min: -9999999, max: 9999999 }),
                y: faker.number.float({ min: -9999999, max: 9999999 }),
                z: faker.number.float({ min: -9999999, max: 9999999 }),
                w: faker.number.float({ min: -9999999, max: 9999999 }),
            },
        };
    }).map((v) => JSON.parse(JSON.stringify(v))); // force shape loss
}
