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

const buffer = new ArrayBuffer(4096, { maxByteLength: 1024 * 1024 * 512 });
const ctx: st.WriterContext<ArrayBuffer> = {
    offset: 0,
    bytes: new Uint8Array(buffer),
    view: new DataView(buffer),
    popPath: () => {},
    pushPath: () => {},
    reserve: (length: number) => {
        if (length <= 0) return;
        while (ctx.offset + length > buffer.byteLength) {
            buffer.resize(buffer.byteLength * 2);
        }
    },
};

function write<T>(serializer: st.Serializer<T>, value: NoInfer<T>): Uint8Array {
    ctx.offset = 0;
    serializer.write(ctx, value);
    return ctx.bytes.subarray(0, ctx.offset);
}

export const entityStructo: EncoderImplementation<Entity[]> = {
    name: "structo",
    baseline: true,
    encode(entities: Entity[]) {
        return write(EntityList, entities);
    },
    decode(bytes): Entity[] {
        return st.read(EntityList, bytes.buffer, { disableErrorReporting: true });
    },
};
