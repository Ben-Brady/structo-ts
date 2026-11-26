import { BSON } from "bson";
import type { EncoderImplementation } from "../lib.ts";
import type { Entity } from "./index.ts";

export const entityBson: EncoderImplementation<Entity[]> = {
    name: "bson",
    encode(value) {
        return BSON.serialize({ v: value }) as Uint8Array<ArrayBuffer>;
    },
    decode(data) {
        const bytes = new Uint8Array(data);
        const doc = BSON.deserialize(bytes) as { v: Entity[] };
        return doc.v;
    },
};
