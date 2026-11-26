import { encode, decode } from "msgpackr";
import type { EncoderImplementation } from "../lib.ts";
import type { Entity } from "./index.ts";

export const entityMsgpack: EncoderImplementation<Entity[]> = {
    name: "msgpack",
    encode(value) {
        return new Uint8Array(encode(value));
    },
    decode(data) {
        return decode(data);
    },
};
