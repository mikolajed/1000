import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const types = execFileSync("node_modules/.bin/supabase", ["gen", "types", "--schema", "public"], {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
});
if (!types.includes("export type Database"))
  throw new Error("Type generation returned no database types");
writeFileSync("src/lib/database.types.ts", types);
execFileSync("node_modules/.bin/prettier", ["--write", "src/lib/database.types.ts"], {
  stdio: "ignore",
});
console.log("Generated src/lib/database.types.ts from the local schema.");
