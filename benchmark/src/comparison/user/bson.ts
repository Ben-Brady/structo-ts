import { BSON } from "bson";
import type { User } from "./index.ts";
import type { EncoderImplementation } from "../lib.ts";

export const userBson: EncoderImplementation<User[]> = {
    name: "bson",
    encode(value) {
        return BSON.serialize({ v: value }) as Uint8Array<ArrayBuffer>;
    },
    decode(data) {
        const bytes = new Uint8Array(data);
        const doc = BSON.deserialize(bytes) as { v: User[] };
        return doc.v;
    },
};
