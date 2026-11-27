/**
 * Investigating whether or not the flatbuffer implementation of uint using typearrays is faster
 * Conclusion: Nope lol, more code for less performance
 */

import { bench, boxplot, group, run, summary } from "mitata";
import { faker } from "@faker-js/faker";
import { st } from "@nnilky/structo";

import * as bitshift from "./bitshift.ts";
import * as regular from "./regular.ts";
import * as unsafe from "./unsafe.ts";
import * as invalid from "./invalid.ts";

const KB = 1024;
const MB = KB * 1024;

// avoid overhead of allocating a new output each time
const buffer = new ArrayBuffer(8 * MB);
const numbers = Array.from({ length: 500_000 }, () => faker.number.int(2 ** 16 - 1));

function runTest(type: st.Serializer<number>) {
    const array = st.array(st.u32(), type);
    st.writeInto(buffer, 0, array, numbers);
}

summary(() => {
    boxplot(() => {
        bench(`invalid`, () => runTest(invalid.u16("little")));
        bench(`unsafe`, () => runTest(unsafe.u16("little")));
        bench(`regular`, () => runTest(regular.u16("little"))).baseline(true);
        bench(`bitshift`, () => runTest(bitshift.u16_le));
    });
});
run();
