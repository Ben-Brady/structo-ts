import type { EncoderImplementation } from "../lib.ts";
import type { Entity } from "./index.ts";

export const entityHandwritten: EncoderImplementation<Entity[]> = {
    name: "handwritten",
    encode(entities) {
        const PER_SIZE = 48;
        const data = new ArrayBuffer(4 + PER_SIZE * entities.length);
        const view = new DataView(data);

        view.setUint32(0, entities.length);
        for (let i = 0; i < entities.length; i++) {
            let offset = 4 + i * PER_SIZE;
            const entity = entities[i];
            view.setUint32(offset, entity.id);
            view.setUint16(offset + 4, entity.type);
            view.setUint16(offset + 6, entity.health);

            view.setFloat64(offset + 8, entity.position.x);
            view.setFloat64(offset + 16, entity.position.y);
            view.setFloat64(offset + 24, entity.position.z);

            view.setFloat32(offset + 32, entity.rotation.w);
            view.setFloat32(offset + 36, entity.rotation.x);
            view.setFloat32(offset + 40, entity.rotation.y);
            view.setFloat32(offset + 44, entity.rotation.z);
        }

        return new Uint8Array(data);
    },
    decode(data): Entity[] {
        const PER_SIZE = 48;
        const view = new DataView(data.buffer);

        const length = view.getUint32(0);
        return Array.from({ length }, (_, i) => {
            let offset = 4 + i * PER_SIZE;
            return {
                id: view.getUint32(offset),
                type: view.getUint16(offset + 4),
                health: view.getUint16(offset + 6),
                position: {
                    x: view.getFloat64(offset + 8),
                    y: view.getFloat64(offset + 16),
                    z: view.getFloat64(offset + 24),
                },
                rotation: {
                    w: view.getFloat32(offset + 32),
                    x: view.getFloat32(offset + 36),
                    y: view.getFloat32(offset + 40),
                    z: view.getFloat32(offset + 44),
                },
            };
        });
    },
};
