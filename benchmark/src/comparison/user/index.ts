import { faker } from "@faker-js/faker";
import { createBenchmark, type BenchmarkConfig } from "../lib.ts";
import { userHandwritten } from "./handwritten.ts";
import { userStructo } from "./structo.ts";
import { userBson } from "./bson.ts";
import { userMsgpack } from "./msgpack.ts";
import { userProtobuf } from "./protobuf/protobuf.ts";

export function createUserBenchmarks(config: BenchmarkConfig) {
    const implementations = [userHandwritten, userStructo, userProtobuf, userMsgpack, userBson];
    createBenchmark({ name: "user/1", dataset: generateData(1), implementations, config });
    createBenchmark({ name: "user/250", dataset: generateData(250), implementations, config });
    createBenchmark({ name: "user/25k", dataset: generateData(25_000), implementations, config });
}

export type User = {
    id: string;
    name: string;
    createdAt: Date;
};

function generateData(size: number): User[] {
    return Array.from({ length: size }, (_, i): User => {
        faker.seed(i);
        return {
            id: faker.string.uuid(),
            name: faker.person.fullName(),
            createdAt: faker.date.anytime(),
        };
    });
}
