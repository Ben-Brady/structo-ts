//@ts-expect-error node import
import * as fs from "node:fs";
import { st } from "../src/index.ts";

type WavFile = st.Infer<typeof WavFile>;
const WavFile = st.object({
    filetype: st.asciiLiteral("RIFF"),
    body: st.asType(
        st.bytes(st.u32("little")),
        st.object({
            format: st.asciiLiteral("WAVE"),

            metadata: st.object({
                infoHeader: st.asciiLiteral("fmt "),
                infoLength: st.asLiteral(st.u32("little"), 16),
                audioFormat: st.u16(),
                channels: st.u16(),
                frequency: st.u32(),
                bytePerSecond: st.u32(),
                bytePerBlock: st.u16(),
                bitsPerSample: st.u16(),
            })

            dataChunk: st.object({
                dataHeader: st.asciiLiteral("data"),
                audioData: st.bytes(st.u32("little")),
            })
        }),
    ),
});

const path = import.meta.resolve("./data/town.wav").replace("file://", "");
const data = new Uint8Array(fs.readFileSync(path));

const wav = st.read(WavFile, data);
console.log(wav);

// // Amplify the volume
// const audioData = (() => {
//     if (wav.body.bitsPerSample == 8) return new Int8Array(wav.body.audioData);
//     if (wav.body.bitsPerSample == 16) return new Int16Array(wav.body.audioData);
//     if (wav.body.bitsPerSample == 32) return new Int32Array(wav.body.audioData);
//     throw new Error(`Unsupported bit count: ${wav.body.bitsPerSample}`);
// })();
// const maxVolume = 256 ** audioData.BYTES_PER_ELEMENT - 1;
// audioData.map((v) => Math.min(maxVolume, v * 1.1));
