# Google sign-in setup

The maintainer accepted
[SDR-0002](decisions/sdr/0002-google-administrator-sign-in.md).
Google is enabled and verified in production. Real Google sign-in reaches
the private game list, survives reload and uses the existing administrator
account. Password fallback remains available. This guide contains no provider
credentials.

## Current provider setup

A dedicated Google Cloud project, `tysiac-scorebook` (Tysiac Scorebook), was
created without attaching billing. Its Google Auth Platform consent screen is
configured as External / Testing with the existing owner as its sole test user.
The configured scopes are exactly `openid`, `userinfo.email` and
`userinfo.profile`; sensitive/restricted scope lists are empty.

The owner reports creating the Web application client and saving its
credentials directly in Supabase. Google is enabled, email remains enabled,
and public signup/anonymous sign-in remain disabled. After the owner corrected
the secret, real Google sign-in and automatic identity linking succeeded.
The original Auth user ID is unchanged; production still has exactly one Auth
account and one administrator. No client secret was read or entered by the
agent.

## Google OAuth client

Use the [Google Auth Platform](https://console.cloud.google.com/auth/overview)
in a project controlled by the maintainer. Create a Web application OAuth
client for Tysiąc. No billing account or paid Google API is part of this setup.
Configure the audience for the intended owner and use only the basic identity
scopes required by Supabase (`openid`, email and profile).

Production JavaScript origin:

```text
https://tysiac-scorebook.vercel.app
```

Google's authorized redirect URI goes to **Supabase**, not the application's
own callback route:

```text
https://jjcdblsubngrkiekhxiy.supabase.co/auth/v1/callback
```

Enter the resulting client ID and secret directly into the Google provider
configuration in [Supabase](https://supabase.com/dashboard/project/jjcdblsubngrkiekhxiy/auth/providers?provider=Google).
Do not paste the secret into chat, tracked files or screenshots. An application
button alone cannot enable Google login without these provider credentials.

## Application callback and release

The localized sign-in entry and callback use the existing cookie-based
Supabase client. Set the server-only `APP_ORIGIN` to the canonical production
origin above. Do not derive it from request headers or use a preview address.
The production configuration helper adds these exact application redirect
URLs to the Supabase allowlist:

```text
https://tysiac-scorebook.vercel.app/pl/auth/callback
https://tysiac-scorebook.vercel.app/en/auth/callback
```

The start and callback handlers must use a configured canonical application
origin. After exchanging a valid code, verify the live administrator registry;
opening a Google session alone never authorizes scorebook access. Finish at
the same locale's game list. Errors return to that locale's login screen with
a translated message, without exposing raw callback parameters.

Keep public signup disabled. Verify the owner's Google identity attaches to
the existing administrator user ID; never replace the registry with a newly
created account just to make a test pass. Keep the password fallback available.
The button is shown only when public Auth settings report Google enabled and
signup disabled, and `APP_ORIGIN` is valid. An unavailable settings endpoint
hides the button; password login remains available. No Google secret is needed
in the Next.js environment. Refresh the login screen after enabling Google.

After configuring the provider, verify success, rejection, cancellation,
invalid callbacks, fixed redirect destinations and both languages before
relying on Google for a real game. The owner completes the real
Google consent step in their own browser. Deploy manually; the previously
cancelled Git-to-Vercel automation remains out of scope.

Provider references: [Google sign-in](https://supabase.com/docs/guides/auth/social-sign-in/auth-google),
[identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking).

## Code and verification

`src/lib/google-actions.ts` starts the SDK flow in a Server Action, so the
PKCE verifier reaches the browser as a response cookie. The localized callback
exchanges the code and calls the same verified-user/live-registry check used by
other server operations. It ignores redirect parameters and host headers.
Known errors become translated login messages. Callback responses are not
cached and suppress referrers. Development logging excludes callbacks and
Server Function arguments; do not enable request/body logging for login.
Provider-managed access logs remain subject to the provider's own policies.

`npm test` covers fixed origins, invalid configuration, enabled-provider
conditions, sign-in destinations, callback failure/cancellation, verified
identity and denied registry membership. Mocked provider tests do not establish
that real Google consent or automatic identity linking succeeded. Complete
that check with the same Google email as the provisioned owner, then confirm
the Auth user ID is unchanged in the trusted dashboard. Test an unrelated
Google account separately; it must not access the scorebook. Do not enable
registration if linking fails.

For rollback, disable Google in Supabase and remove the two callback URLs.
Keep password login, the existing owner and its registry entry.

## Owner credential handoff

1. In the prepared Google client form, click **Create**. Copy the generated
   Client ID and Client secret only into the trusted Supabase provider form.
   Do not send them in chat or store the downloaded client JSON in the repo.
2. Sign in to the linked Supabase dashboard with the existing owner account.
   Open Authentication → Sign In / Providers → Google. Enable Google, enter
   its Client IDs and Client Secret fields, and save. Leave skip-nonce and
   unverified/no-email allowances disabled. Keep global public signup disabled.
3. Close the Google credential popup before asking an agent to inspect the
   browser again. Verify Google login on the live scorebook using the same
   account as the provisioned administrator. The application reads provider
   availability dynamically; enabling Google does not require another deploy.
4. Report only that setup is complete. An agent can then verify provider flags,
   the unchanged administrator ID and Google identity membership without
   retrieving or displaying the secret. An unrelated Google account must still
   fail access; do not add another tester or administrator just for convenience.

## Provider credential troubleshooting

An earlier trial reached the Google-to-Supabase callback, but provider code
exchange failed with `invalid_client`, identified through redacted log-category
aggregation. The owner corrected the secret and the next real trial succeeded.
If this failure recurs, it precedes the application's PKCE session exchange;
do not enable signup, change RLS or replace the administrator to resolve it.
The owner must compare
the Client ID and re-enter the complete Client Secret from the same Google Web
client directly in Supabase. A masked secret value cannot be copied back as a
credential. If the full value is unavailable, the owner can create a replacement
secret in Google and enter it directly in Supabase. Retain the old secret until
the replacement is verified. Do not send either value to an agent.

The localized callback explicitly sends an empty URL fragment with redirects.
This prevents the browser carrying Supabase's provider error fragment onto the
login screen; only a translated application error remains. No raw provider
messages or codes are echoed by application responses.

## Observed production verification

A real Google login selected the owner's account, completed Google's basic
name/profile/email consent and reached the Polish game list. The session
survived reload and opened both Polish and English game screens. Database
checks confirm that Google is linked to the same original administrator UUID,
with one Auth account, one administrator and no Google identities outside that
registry. Password fallback, verified-owner `read_book`, and anonymous HTTP
read/RPC denial still pass. The independent database role test also denied an
unrelated synthetic identity; a real second Google account was not used.
No scorebook records or administrator entries were changed during these checks;
Google identity linking was the intended Auth change. Provider secrets were
not read or modified. No independent reviewer was involved.
