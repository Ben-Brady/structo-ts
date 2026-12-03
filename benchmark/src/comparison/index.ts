import { createEntityBenchmarks } from "./entity/index.ts";
import { runBenchmarks, outputBenchmarksToJson } from "./lib.ts";
import { createUserBenchmarks } from "./user/index.ts";

createEntityBenchmarks({ compact: true });
createUserBenchmarks({ compact: true });
runBenchmarks();
// outputBenchmarksToJson();
