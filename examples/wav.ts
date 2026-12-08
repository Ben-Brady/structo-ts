//@ts-expect-error node import
import * as fs from "node:fs";
import { st } from "../src/index.ts";

const WavFile = st.flatten(
    st.object({
        filetype: st.asciiLiteral("RIFF"),
    }),
    st.lazy(() => st.asType(st.bytes(st.u32()), WavBody)),
);

const WavBody = st.object({
    format: st.asciiLiteral("WAVE"),
    metadataHeader: st.asLiteral(st.fixedAscii(4), "fmt "),
    metadata: st.asType(
        st.bytes(st.u32()),
        st.lazy(() => WavMetadata),
    ),
    dataHeader: st.asLiteral(st.fixedAscii(4), "data"),
    audioData: st.bytes(st.u32()),
});

const AudioFormat = st.asStringEnum(st.u16(), {
    PCM: 0x0001,
    IEEE_FLOAT: 0x0003,
    ALAW: 0x0006,
    MULAW: 0x0007,
    EXTENSIBLE: 0xfffe,
});

const WavMetadata = st.object({
    audioFormat: AudioFormat,
    channels: st.u16(),
    frequency: st.u32(),
    bytePerSecond: st.u32(),
    bytePerBlock: st.u16(),
    bitsPerSample: st.u16(),
});

const INPUT_PATH = import.meta.resolve("./data/town.wav").replace("file://", "");
const OUTPUT_PATH = INPUT_PATH.replace("town.wav", "town-speedup.wav");
const data = new Uint8Array(fs.readFileSync(INPUT_PATH));

const wav = st.read(WavFile, data);
wav.metadata.frequency *= 1.5; // speed up by 1.5x
fs.writeFileSync(OUTPUT_PATH, st.write(WavFile, wav));
