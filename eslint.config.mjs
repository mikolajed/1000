import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([
    ".next/**",
    ".venv/**",
    ".vercel/**",
    ".local-ops/**",
    "artifacts/**",
    "backups/**",
    "src/lib/database.types.ts",
    "supabase/.temp/**",
    "coverage/**",
    "*.local.json",
  ]),
]);
