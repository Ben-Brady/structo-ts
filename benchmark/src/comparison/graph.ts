import { createEntityBenchmarks } from "./entity/index.ts";
import { outputBenchmarksToJson } from "./lib.ts";
import { createUserBenchmarks } from "./user/index.ts";

createEntityBenchmarks({ compact: true });
createUserBenchmarks({ compact: true });
outputBenchmarksToJson();
