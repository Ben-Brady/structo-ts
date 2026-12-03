import { st } from "../src";

type PacketType = (typeof PacketType)[keyof typeof PacketType];
const PacketType = st.asStringEnum(st.u8(), {
    movement: 0,
    rotation: 1,
    attack_player: 2,
});

export type PacketBundle = st.Infer<typeof PacketBundle>;
export const PacketBundle = st.array(
    st.u8(),
    st.lazy(() => Packet),
);

export type Packet = st.Infer<typeof Packet>;
export const Packet = st.lazy(() =>
    st.taggedUnion(PacketType, {
        movement: MovementPacket,
        rotation: RotationPacket,
        attack_player: AttackPlayerPacket,
    }),
);

export type MovementPacket = st.Infer<typeof MovementPacket>;
export const MovementPacket = st.object({
    x: st.f32(),
    y: st.f32(),
    z: st.f32(),
});

export type RotationPacket = st.Infer<typeof RotationPacket>;
export const RotationPacket = st.object({
    yaw: st.f32(),
    pitch: st.f16(),
    roll: st.f16(),
});

export type AttackPlayerPacket = st.Infer<typeof AttackPlayerPacket>;
export const AttackPlayerPacket = st.object({
    playerId: st.u32(),
});

function handlePacket(packet: Packet) {
    if (packet.type === "movement") {
        const { x, y, z } = packet.value;
        console.log(`Moving to ${x},${y},${z}`);
    }

    if (packet.type === "rotation") {
        const { pitch, roll, yaw } = packet.value;
        console.log(`Looking at pitch=${pitch} roll=${roll} yaw=${yaw}`);
    }

    if (packet.type === "attack_player") {
        const { playerId } = packet.value;
        console.log(`Attacking player ${playerId}`);
    }
}

const packets: Packet[] = [
    {
        type: "movement",
        value: { x: 103.0, y: 16.0, z: -143.0 },
    },
    {
        type: "attack_player",
        value: { playerId: 3 },
    },
    {
        type: "rotation",
        value: { pitch: 10, roll: 0, yaw: 0 },
    },
];

const data = st.write(PacketBundle, packets);

const bundle = st.read(PacketBundle, data);
for (const packet of bundle) {
    handlePacket(packet);
}
