import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const projectRef = process.argv[2];
if (!projectRef || !/^[a-z]{20}$/.test(projectRef))
  throw new Error("Supply the confirmed production project reference");
const cli = (args) => {
  try {
    return JSON.parse(
      execFileSync("node_modules/.bin/supabase", args, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }),
    );
  } catch {
    throw new Error(
      `Supabase CLI ${args[0]} request failed; output was withheld to protect credentials`,
    );
  }
};
const identity = cli(["whoami", "--output-format", "json"]);
if (!identity.email) throw new Error("Supabase CLI identity is unavailable");
const response = cli(["projects", "api-keys", `--remote=${projectRef}`, "--reveal", "-o", "json"]);
const keys = Array.isArray(response) ? response : (response.keys ?? response.api_keys);
if (!Array.isArray(keys))
  throw new Error("Unrecognized API-key response; no credentials were printed");
const credential =
  keys.find((k) => k.type === "secret" && !k.disabled) ??
  keys.find((k) => k.name === "service_role");
const key = credential?.api_key ?? credential?.key;
if (!key) throw new Error("No privileged provisioning key is available");
const client = createClient(`https://${projectRef}.supabase.co`, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const { data, error } = await client.auth.admin.listUsers({ page: 1, perPage: 100 });
if (error) throw new Error("Could not inspect Auth accounts");
const existing = data.users.find((user) => user.email === identity.email);
const filename = "admin-access.local.json";
if (existing) {
  if (!existsSync(filename))
    throw new Error(
      "The owner account already exists; use trusted password recovery instead of replacing its password",
    );
  const saved = JSON.parse(readFileSync(filename, "utf8"));
  if (saved.userId !== existing.id || saved.projectRef !== projectRef)
    throw new Error("Stored local credentials belong to another account/project");
  console.log(`Administrator already provisioned: ${existing.id}`);
} else {
  const password = randomBytes(32).toString("base64url") + "!7aA";
  const { data: created, error: createError } = await client.auth.admin.createUser({
    email: identity.email,
    password,
    email_confirm: true,
  });
  if (createError) throw new Error("Administrator creation failed; no credentials were printed");
  writeFileSync(
    filename,
    JSON.stringify(
      {
        projectRef,
        email: identity.email,
        password,
        userId: created.user.id,
        recovery:
          "Use the trusted Supabase administrator API/dashboard to reset this account if needed. Never commit or share this file.",
      },
      null,
      2,
    ) + "\n",
    { mode: 0o600, flag: "wx" },
  );
  chmodSync(filename, 0o600);
  console.log(`Administrator created: ${created.user.id}`);
}
console.log(
  `Private sign-in details are in ${filename}; no password or privileged key was logged.`,
);
