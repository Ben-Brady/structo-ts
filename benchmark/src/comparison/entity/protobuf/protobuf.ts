import type { EncoderImplementation } from "../../lib.ts";
import { decodeEntityList, encodeEntityList } from "./user.protobuf.ts";

export const entityProtobuf: EncoderImplementation<Entity[]> = {
    name: "protobuf",
    encode(value) {
        return encodeEntityList({ entities: value });
    },
    decode(data) {
        return decodeEntityList(data).entities!;
    },
};
