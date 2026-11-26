import { createEntityBenchmarks } from "./entity/index.ts";
import { startBenchmarks } from "./lib.ts";
import { createUserBenchmarks } from "./user/index.ts";

createEntityBenchmarks({ compact: true });
createUserBenchmarks({ compact: true });
startBenchmarks();
