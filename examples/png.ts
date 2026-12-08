import { st } from "../src/index.ts";
import * as fs from "node:fs";

const hexLiteral = (hexBytes: string[]) => {
    const hex = Array.from(hexBytes.join(""))
        .filter((v) => /[a-fA-F0-9]/.exec(v))
        .join("");
    const underlying = st.fixedBytes(hex.length / 2);
    return st.asLiteral(st.asHex(underlying), hex.toUpperCase());
};

const PngFile = st.lazy(() =>
    st.object({
        header: hexLiteral(["89 50 4E 47 0D 0A 1A 0A"]),
        chunks: st.exhaustiveArray(PNGChunk),
    }),
);

const length = st.createReference<number>();
const PNGChunk = st.object({
    length: length.pointer(st.u32("big")),
    _: st.padding(4),
    type: st.asAscii(st.fixedBytes(4)),
    data: st.bytes(st.offset(st.u32("big"), "relative", -8)),
    crc: st.u32(),
});

const start = performance.now();
const path = import.meta.resolve("./data/image.png").replace("file://", "");
const data = fs.readFileSync(path);
const file = st.read(PngFile, data);

for (const chunk of file.chunks) {
    console.log(`${chunk.type} - ${chunk.length} bytes`);
}
console.log(`Loaded in ${(performance.now() - start).toFixed()}ms`);
