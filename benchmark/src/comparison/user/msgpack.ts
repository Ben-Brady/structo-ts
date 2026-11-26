import { encode, decode } from "msgpackr";
import type { User } from "./index.ts";
import type { EncoderImplementation } from "../lib.ts";

export const userMsgpack: EncoderImplementation<User[]> = {
    name: "msgpack",
    encode(value) {
        return new Uint8Array(encode(value));
    },
    decode(data) {
        return decode(data);
    },
};
