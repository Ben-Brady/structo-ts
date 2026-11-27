import type { EncoderImplementation } from "../../lib.ts";
import type { Entity as EntityType } from "../index.ts";
import { Entity, EntityList } from "./generated/proto.ts";
import flatbuffers from "flatbuffers";

let builder = new flatbuffers.Builder(1024);
export const entityFlatbuffer: EncoderImplementation<EntityType[]> = {
    name: "FlatBuffers",
    encode(value) {
        builder.clear();
        EntityList.startEntitiesVector(builder, value.length);
        for (let i = value.length - 1; i >= 0; i--) {
            const entity = value[i];
            Entity.createEntity(
                builder,
                entity.id,
                entity.type,
                entity.health,
                entity.position.x,
                entity.position.y,
                entity.position.z,
                entity.rotation.x,
                entity.rotation.y,
                entity.rotation.z,
                entity.rotation.w,
            );
        }
        let entities = builder.endVector();

        EntityList.startEntityList(builder);
        EntityList.addEntities(builder, entities);
        let entityList = EntityList.endEntityList(builder);
        builder.finish(entityList);
        return builder.asUint8Array();
    },
    decode(data) {
        const bb = new flatbuffers.ByteBuffer(data);
        const entitiyList = EntityList.getRootAsEntityList(bb);
        return Array.from({ length: entitiyList.entitiesLength() }, (_, i) => {
            const v = entitiyList.entities(i);
            return {
                id: v!.id(),
                health: v!.health(),
                type: v!.type(),
                position: {
                    x: v!.position()!.x(),
                    y: v!.position()!.y(),
                    z: v!.position()!.z(),
                },
                rotation: {
                    x: v!.rotation()!.x(),
                    y: v!.rotation()!.y(),
                    z: v!.rotation()!.z(),
                    w: v!.rotation()!.w(),
                },
            };
        });
    },
};
