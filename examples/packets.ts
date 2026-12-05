import { st } from "../src/index.ts";

type PacketType = (typeof PacketType)[keyof typeof PacketType];
const PacketType = st.asStringEnum(st.u8(), {
    movement: 0,
    rotation: 1,
    attack: 2,
});

export type PacketBundle = st.Infer<typeof PacketBundle>;
export const PacketBundle = st.array(
    st.u8(),
    st.lazy(() => Packet),
);

export type Packet = st.Infer<typeof Packet>;
export const Packet = st.objectUnion(PacketType, "type", {
    movement: st.lazy(() => MovementPacket),
    rotation: st.lazy(() => RotationPacket),
    attack: st.lazy(() => AttackPacket),
});

export type MovementPacket = st.Infer<typeof MovementPacket>;
export const MovementPacket = st.object({
    type: st.asLiteral(PacketType, "movement"),
    x: st.f32(),
    y: st.f32(),
    z: st.f32(),
});

export type RotationPacket = st.Infer<typeof RotationPacket>;
export const RotationPacket = st.object({
    type: st.asLiteral(PacketType, "rotation"),
    yaw: st.f32(),
    pitch: st.f16(),
    roll: st.f16(),
});

export type AttackPacket = st.Infer<typeof AttackPacket>;
export const AttackPacket = st.object({
    type: st.asLiteral(PacketType, "attack"),
    targetId: st.u32(),
});

function handlePacket(packet: Packet) {
    if (packet.type === "movement") {
        const { x, y, z } = packet;
        console.log(`Moving to ${packet.x},${y},${z}`);
    }

    if (packet.type === "rotation") {
        console.log(`Looking at pitch=${packet.pitch} roll=${packet.roll} yaw=${packet.yaw}`);
    }

    if (packet.type === "attack") {
        console.log(`Attacking entity ${packet.targetId}`);
    }
}

const packets: Packet[] = [
    {
        type: "movement",
        x: 103.0,
        y: 16.0,
        z: -143.0,
    },
    {
        type: "attack",
        targetId: 3,
    },
    {
        type: "rotation",
        pitch: 10,
        roll: 0,
        yaw: 0,
    },
];

const data = st.write(PacketBundle, packets);

const bundle = st.read(PacketBundle, data);
for (const packet of bundle) {
    handlePacket(packet);
}
