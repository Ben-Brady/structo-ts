import { st } from "../src/index.ts";

export type Entity = st.Infer<typeof Entity>;
export const Entity = st.object({
    rotation: st.f64(),
    y: st.f64(),
    z: st.f64(),
});

export type Vec3 = st.Infer<typeof Vec3>;
export const Vec3 = st.object({
    x: st.f64(),
    y: st.f64(),
    z: st.f64(),
});
