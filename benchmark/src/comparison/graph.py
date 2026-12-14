import matplotlib.pyplot as plt
from pathlib import Path
import json
from datetime import timedelta
import matplotlib as mpl
from matplotlib.ticker import FuncFormatter, AutoLocator
import typing as t

JSON_FOLDER = Path("src/comparison/graphs")
OUTPUT_FOLDER = Path("./graphs")

COLOR = "#e2e2dc"
mpl.rcParams["text.color"] = COLOR
mpl.rcParams["axes.labelcolor"] = COLOR
mpl.rcParams["xtick.color"] = COLOR
mpl.rcParams["ytick.color"] = COLOR


def generate_graph(path: Path):
    print(path)
    json_data = json.loads(path.read_text())
    name = path.stem
    fig, ax = plt.subplots()
    fig.tight_layout(pad=5)

    NANOSECONDS = 1_000_000_000
    PER_RUN = 10_000
    runs = [
        (run["name"], 1 / (run["stats"]["avg"] / PER_RUN / NANOSECONDS))
        for run in json_data
    ]
    runs.sort(key=lambda x: x[1])

    colors = [getColour(v[0], i) for i, v in enumerate(runs)]
    ax.set_title(name.title(), {"fontsize": 14, "fontweight": 700})
    ax.set_xlabel("Encode/s")

    def format_rate(x: int, pos: t.Any):
        MILLION = 1_000_000
        if x % MILLION == 0:
            return f"{x / MILLION:.0f}M/s"
        else:
            return f"{x / MILLION:.1f}M/s"

    ax.xaxis.set_major_locator(AutoLocator())
    ax.xaxis.set_major_formatter(FuncFormatter(format_rate))

    ax.barh(
        y=[x[0] for x in runs],  #
        width=[x[1] for x in runs],
        color=colors,
    )
    fig.savefig(
        fname=f"{OUTPUT_FOLDER}/{path.stem.replace(' ', '-')}.svg",
        transparent=True,
    )
    fig.show()


def getColour(name: str, index: int):
    namedColours = {
        "handwritten": "#c9cbcf",
        "flatbuffers": "#9966ff",
        "structo": "#f37c00",
        "protobuf": "#00b8cc",
        "msgpack": "#30a4ff",
        "bson": "#0fc05c",
    }
    indexedColours = [
        "#ff6384",
        "#ff9f40",
        "#ffcd56",
        "#4bc0c0",
        "#36a2eb",
        "#9966ff",
        "#c9cbcf",
    ]
    return namedColours.get(name.lower()) or indexedColours[index]


for path in JSON_FOLDER.iterdir():
    generate_graph(path)
