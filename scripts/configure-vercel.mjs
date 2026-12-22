import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const [project, scope] = process.argv.slice(2);
if (!project || !scope) throw new Error("Supply the confirmed Vercel project and Hobby scope");
const source = readFileSync(".env.production.local", "utf8");
for (const name of [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "APP_ORIGIN",
]) {
  const value = source
    .split(/\r?\n/)
    .find((line) => line.startsWith(`${name}=`))
    ?.slice(name.length + 1);
  if (!value) throw new Error(`Missing ${name}`);
  if (name.endsWith("URL") && !/^https:\/\/[a-z]{20}\.supabase\.co$/.test(value))
    throw new Error("Expected a hosted Supabase URL");
  if (name.endsWith("KEY") && !value.startsWith("sb_publishable_"))
    throw new Error("Only a publishable key is allowed in runtime configuration");
  if (name === "APP_ORIGIN" && (!value.startsWith("https://") || new URL(value).origin !== value))
    throw new Error("APP_ORIGIN must be the canonical HTTPS origin");
  try {
    execFileSync(
      "vercel",
      [
        "env",
        "add",
        name,
        "production",
        "--project",
        project,
        "--scope",
        scope,
        "--force",
        "--no-sensitive",
        "--yes",
      ],
      { input: value, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] },
    );
  } catch {
    throw new Error(`Could not configure ${name}; provider output was withheld`);
  }
  console.log(`${name} configured for Production.`);
}
