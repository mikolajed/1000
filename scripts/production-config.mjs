import { mkdirSync, writeFileSync } from "node:fs";
const [projectRef, siteUrl] = process.argv.slice(2);
if (
  !/^[a-z]{20}$/.test(projectRef ?? "") ||
  !siteUrl?.startsWith("https://") ||
  new URL(siteUrl).origin !== siteUrl
)
  throw new Error("Supply a project reference and HTTPS deployment URL");
mkdirSync(".local-ops/supabase", { recursive: true });
writeFileSync(
  ".local-ops/supabase/config.jsonc",
  JSON.stringify(
    {
      project_id: projectRef,
      auth: {
        site_url: siteUrl,
        additional_redirect_urls: ["pl", "en"].map(
          (locale) => `${siteUrl.replace(/\/$/, "")}/${locale}/auth/callback`,
        ),
        enable_signup: false,
        enable_anonymous_sign_ins: false,
        minimum_password_length: 12,
        email: { enabled: true, enable_confirmations: true, double_confirm_changes: true },
        sms: { enabled: false },
      },
    },
    null,
    2,
  ),
);
console.log("Prepared minimal production Auth configuration in ignored .local-ops/.");
