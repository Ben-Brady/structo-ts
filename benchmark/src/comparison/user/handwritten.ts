import type { EncoderImplementation } from "../lib.ts";
import type { User } from "./index.ts";

export const userHandwritten: EncoderImplementation<User[]> = {
    name: "handwritten",
    encode(users: User[]) {
        let maxSize = 0;
        for (const user of users) {
            maxSize += 12 + (user.id.length + user.name.length) * 2;
        }

        const buffer = new ArrayBuffer(maxSize);
        const view = new DataView(buffer);
        const encoder = new TextEncoder();

        view.setUint32(0, users.length);
        let offset = 4;
        for (const user of users) {
            const { written: idWritten } = encoder.encodeInto(
                user.id,
                new Uint8Array(buffer, offset + 2, user.id.length * 2),
            );
            view.setUint16(offset, idWritten);
            offset += 2 + idWritten;

            const { written: nameWritten } = encoder.encodeInto(
                user.name,
                new Uint8Array(buffer, offset + 2, user.name.length * 2),
            );
            view.setUint16(offset, nameWritten);
            offset += 2 + nameWritten;

            view.setBigUint64(offset, BigInt(Math.floor(user.createdAt.getTime())));
            offset += 4;
        }

        return new Uint8Array(buffer, 0, offset);
    },
    decode(bytes): User[] {
        const buffer = bytes.buffer;
        const view = new DataView(buffer);
        const decoder = new TextDecoder();

        const length = view.getUint32(0);
        let offset = 4;
        return Array.from({ length }, () => {
            const idLength = view.getUint16(offset);
            offset += 2;
            const idTarget = new DataView(buffer, offset, idLength);
            const id = decoder.decode(idTarget);
            offset += idLength;

            const nameLength = view.getUint16(offset);
            offset += 2;
            const nameTarget = new DataView(buffer, offset, nameLength);
            const name = decoder.decode(nameTarget);
            offset += nameLength;

            const createdAt = new Date(Number(view.getBigUint64(offset)));
            offset += 4;
            return { id, name, createdAt };
        });
    },
};
