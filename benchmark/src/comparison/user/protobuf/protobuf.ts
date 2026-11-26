import type { EncoderImplementation } from "../../lib.ts";
import type { User } from "../index.ts";
import { encodeUserList, decodeUserList } from "./protobuf.generated.ts";

export const userProtobuf: EncoderImplementation<User[]> = {
    name: "protobuf",
    encode(value) {
        const data = { users: [] as any[] };
        for (const user of value) {
            data.users?.push({
                id: user.id,
                name: user.name,
                createdAt: user.createdAt.getTime(),
            });
        }
        return encodeUserList(data);
    },
    decode(data) {
        const decoded = decodeUserList(data);
        return decoded.users!.map((user) => ({
            id: user.id!,
            name: user.name!,
            createdAt: new Date(user.createdAt!),
        }));
    },
};
