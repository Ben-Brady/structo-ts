import { createEntityBenchmarks } from "./entity/index.ts";
import { runBenchmarks, outputBenchmarksToJson } from "./lib.ts";
import { createUserBenchmarks } from "./user/index.ts";

createEntityBenchmarks({});
createUserBenchmarks({ compact: true });
runBenchmarks();
