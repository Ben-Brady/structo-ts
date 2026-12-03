/**
 * This is an experiment to see how different container formats affect performance
 * Results are inconclusive, but they all seem immeasurably equivelent
 * The only measured result is that no-store is slower in node?
 * This isn't expected but consistent
 */

import { bench, boxplot, run } from "mitata";
import { st } from "@nnilky/structo";

import * as closure from "./closure.ts";
import * as klass from "./class.ts";
import * as noStore from "./no-store.ts";

const KB = 1024;
const MB = KB * 1024;

type Obj = st.Infer<typeof closureImpl>;
const closureImpl = st.fastObject({
    a: closure.f32("little"),
    b: closure.f32("little"),
    c: closure.f32("little"),
    d: closure.f32("little"),
    e: closure.f32("little"),
    f: closure.f32("little"),
});
const classImpl = st.fastObject({
    a: klass.f32("little"),
    b: klass.f32("little"),
    c: klass.f32("little"),
    d: klass.f32("little"),
    e: klass.f32("little"),
    f: klass.f32("little"),
});
const noStoreImpl = st.fastObject({
    a: noStore.f32,
    b: noStore.f32,
    c: noStore.f32,
    d: noStore.f32,
    e: noStore.f32,
    f: noStore.f32,
});
const buffer = new Uint8Array(16 * MB);

boxplot(() => {
    bench(`no-store`, function* () {
        const objects = Array.from(
            { length: 10_000 },
            (): Obj => ({
                a: Math.random(),
                b: Math.random(),
                c: Math.random(),
                d: Math.random(),
                e: Math.random(),
                f: Math.random(),
            }),
        );
        yield () => st.writeInto(buffer, 0, st.array(st.u32(), noStoreImpl), objects);
    });
    bench(`class`, function* () {
        const objects = Array.from(
            { length: 10_000 },
            (): Obj => ({
                a: Math.random(),
                b: Math.random(),
                c: Math.random(),
                d: Math.random(),
                e: Math.random(),
                f: Math.random(),
            }),
        );
        yield () => st.writeInto(buffer, 0, st.array(st.u32(), classImpl), objects);
    });
    bench(`closure`, function* () {
        const objects = Array.from(
            { length: 10_000 },
            (): Obj => ({
                a: Math.random(),
                b: Math.random(),
                c: Math.random(),
                d: Math.random(),
                e: Math.random(),
                f: Math.random(),
            }),
        );
        yield () => st.writeInto(buffer, 0, st.array(st.u32(), closureImpl), objects);
    });
});
run();
