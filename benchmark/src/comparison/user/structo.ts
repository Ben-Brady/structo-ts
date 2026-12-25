import { st } from "@nnilky/structo";
import type { User } from "./index.ts";
import type { EncoderImplementation } from "../lib.ts";

const User = st.fastObject({
    id: st.string(st.u16()),
    name: st.string(st.u16()),
    createdAt: st.asDate(st.f64()),
});

const UserList = st.array(st.u32(), User);

const arena = st.createWriterArena();
export const userStructo: EncoderImplementation<User[]> = {
    name: "structo",
    baseline: true,
    encode(value) {
        const buffer = arena.write(UserList, value, { disableErrorReporting: true });
        return new Uint8Array(buffer);
    },
    decode(data) {
        return st.read(UserList, data, { disableErrorReporting: true });
    },
};
