import { st } from "@nnilky/structo";
import type { EncoderImplementation } from "../lib.ts";
import type { Entity } from "./index.ts";

const Quaternion = st.fastObject({
    w: st.f32(),
    x: st.f32(),
    y: st.f32(),
    z: st.f32(),
});

const Vec3 = st.fastObject({
    x: st.f64(),
    y: st.f64(),
    z: st.f64(),
});

const Entity = st.fastObject({
    id: st.u32(),
    type: st.u16(),
    health: st.u16(),
    position: Vec3,
    rotation: Quaternion,
});

const EntityList = st.array(st.u32(), Entity);

export const entityStructo: EncoderImplementation<Entity[]> = {
    name: "structo",
    baseline: true,
    encode(entities: Entity[]) {
        const buffer = st.write(EntityList, entities, { disableErrorReporting: true });
        return new Uint8Array(buffer);
    },
    decode(bytes): Entity[] {
        return st.read(EntityList, bytes.buffer, { disableErrorReporting: true });
    },
};
