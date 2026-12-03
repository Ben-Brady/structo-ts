import {
    CategoryScale,
    Chart,
    LinearScale,
    LineController,
    BarController,
    LineElement,
    BarElement,
    PointElement,
    type ChartConfiguration,
} from "chart.js";
import { Canvas } from "skia-canvas";
import fs from "node:fs/promises";
import type { MitiatiaRun } from "./lib.ts";

Chart.register([
    CategoryScale,
    BarController,
    BarElement,
    LineController,
    LineElement,
    LinearScale,
    PointElement,
]);

export async function createChart(name: string, runs: MitiatiaRun[]) {
    const renames: Record<string, string> = {
        handwritten: "Handwritten",
        structo: "structo",
        protobuf: "msgpackr",
        msgpack: "protobufjs",
        bson: "bson",
    };

    runs = runs.toSorted((a, b) => a.stats.avg - b.stats.avg);
    const names = runs.map((v) => v.name);
    const labels = names.map((v) => renames[v] ?? v);
    const lookup: Record<string, string> = {
        handwritten: "#ff6384",
        structo: "#f37c00",
        protobuf: "#00b8cc",
        msgpack: "#30a4ff",
        bson: "#0fc05c",
    };
    const borderColors = [
        "#ff6384",
        "#ff9f40",
        "#ffcd56",
        "#4bc0c0",
        "#36a2eb",
        "#9966ff",
        "#c9cbcf",
    ];

    const getBackgroundColor = (name: string, index: number) => lookup[name] ?? borderColors[index];

    const canvas = new Canvas(750, 600);
    const data = {
        labels: labels,
        datasets: [
            {
                data: runs.map((v) => v.stats.avg),
                backgroundColor: names.map(getBackgroundColor),
            },
        ],
    };
    const chart = new Chart(canvas as any, {
        type: "bar",
        data,
        options: {
            font: {
                size: 24,
                family: "Courier",
                weight: "bold",
            },
            backgroundColor: "white",
            color: "black",
            indexAxis: "y",
            scales: {
                y: {
                    beginAtZero: true,
                    labels,
                },
            },
            plugins: {
                title: {
                    display: true,
                    text: "Chart Title",
                },
            },
        },
    });
    chart.buildOrUpdateScales();
    chart.buildOrUpdateControllers();
    chart.update();
    const buffer = await canvas.toBuffer("png", { matte: "white", msaa: 4 });
    chart.destroy();
    return buffer;
}

async function createTestChart() {
    const JSON_DATA =
        '[{"stats":{"min":75.109130859375,"max":657.379638671875,"p25":84.316162109375,"p50":89.014892578125,"p75":94.882568359375,"p99":573.0634765625,"p999":638.107421875,"avg":100.84608033668039,"ticks":6590464,"heap":{"_":1600,"total":10816,"min":0,"max":576,"avg":6.76}},"name":"handwritten"},{"stats":{"min":138.60302734375,"max":748.2548828125,"p25":146.497802734375,"p50":151.530517578125,"p75":160.522705078125,"p99":701.05224609375,"p999":740.670166015625,"avg":170.66456137412837,"ticks":3964928,"heap":{"_":963,"total":12928,"min":0,"max":832,"avg":13.424714434060228}},"name":"structo"},{"stats":{"min":171.685302734375,"max":557.84619140625,"p25":179.842529296875,"p50":184.112060546875,"p75":193.247314453125,"p99":480.709228515625,"p999":546.158447265625,"avg":196.77614213844046,"ticks":3457024,"heap":{"_":844,"total":10240,"min":0,"max":512,"avg":12.132701421800947}},"name":"protobuf"},{"stats":{"min":366.02978515625,"max":734.4208984375,"p25":398.110595703125,"p50":403.453369140625,"p75":412.015869140625,"p99":527.578125,"p999":724.236083984375,"avg":411.1199265653864,"ticks":1662976,"heap":{"_":406,"total":12144,"min":0,"max":384,"avg":29.911330049261085}},"name":"msgpack"},{"stats":{"min":2046.222412109375,"max":3831.386962890625,"p25":2120.92626953125,"p50":2197.15673828125,"p75":2314.936767578125,"p99":3819.103271484375,"p999":3819.103271484375,"avg":2395.9232285443472,"ticks":278528,"heap":{"_":66,"total":14874,"min":0,"max":3648,"avg":225.36363636363637}},"name":"bson"}]';
    const runs: MitiatiaRun[] = JSON.parse(JSON_DATA);
    const buffer = await createChart("Writing 1k Users", runs);
    await fs.writeFile("output.png", buffer);
}

createTestChart();
