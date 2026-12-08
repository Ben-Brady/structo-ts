import type { EncoderImplementation } from "../../lib.ts";
import type { User as UserType } from "../index.ts";
import { User, Users } from "./generated/proto.ts";
import flatbuffers from "flatbuffers";

let builder = new flatbuffers.Builder(1024);
export const userFlatbuffer: EncoderImplementation<UserType[]> = {
    name: "FlatBuffers",
    encode(value) {
        builder.clear();

        const userOffsets = value.map((user) => {
            const userId = builder.createString(user.id);
            const userName = builder.createString(user.name);
            return User.createUser(builder, userId, userName, user.createdAt.getTime());
        });

        Users.startUsersVector(builder, userOffsets.length);
        for (let i = userOffsets.length - 1; i >= 0; i--) {
            builder.addOffset(userOffsets[i]);
        }
        const users = builder.endVector();

        Users.startUsers(builder);
        Users.addUsers(builder, users);
        const entityList = Users.endUsers(builder);
        builder.finish(entityList);

        return builder.asUint8Array();
    },
    decode(data) {
        const bb = new flatbuffers.ByteBuffer(data);
        const userList = Users.getRootAsUsers(bb);
        return Array.from({ length: userList.usersLength() }, (_, i): UserType => {
            const v = userList.users(i);
            return {
                id: v!.id()!,
                name: v!.name()!,
                createdAt: new Date(v!.createdAt()),
            };
        });
    },
};
