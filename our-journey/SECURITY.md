# Our Journey — Security Guide

## What this update adds

- **RLS remains the data boundary.** Client-side checks are convenience only; PostgreSQL policies decide access.
- **Invite-only workspace join:** join codes are random 256-bit tokens, stored only as SHA-256 hashes, single-use, and expire after 24 hours. The workspace UUID is no longer the join credential.
- **Tenant/owner protection:** database triggers reject authenticated updates that change `couple_id` or owner/actor fields on tenant data rows. Profile role and workspace identity cannot be changed directly by the browser.
- **Database audit trail:** `security_events` records successful insert/update/delete operations for app tables. Browser clients can read allowed events but cannot insert/edit/delete audit rows directly.
- **Security page:** displays recent database mutations, current account/session expiry, and a password change form.
- **Vercel headers:** CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- **Frontend allowlist:** Supabase helper rejects unapproved table names and disallows edits to identity/ownership fields.

## GitHub + Vercel deployment safety

- `assets/js/config.js` is ignored by Git and generated during Vercel build from `SUPABASE_URL` and `SUPABASE_ANON_KEY` environment variables.
- Vercel build rejects key values that look like `service_role`/`sb_secret` and rejects a legacy JWT whose role is not `anon`.
- Tailwind is compiled into a local CSS file at build time, removing the runtime Tailwind CDN script and avoiding the need for `unsafe-eval` in the Content Security Policy.
- Configure only the Supabase URL and anon/publishable key in Vercel. Never add database passwords, service-role keys, private keys, or user data.
- Keep the GitHub repository private as a defense-in-depth measure; repository privacy does not replace RLS.

## Apply safely

1. Back up the Supabase database before changing production policies.
2. In Supabase SQL Editor, run `database/security-hardening.sql` after `database/schema.sql`. If this is a fresh project, `schema.sql` already contains the hardening migration at its end; run it once.
3. In Supabase Dashboard → Authentication, enable email confirmation where suitable, configure password/security policies and CAPTCHA if available, review Auth logs, and set the correct production Site URL and redirect URLs.
4. Deploy the repository to Vercel over HTTPS. Verify the browser console for CSP errors, because CSP can reveal external resources that need explicit allowlisting.
5. Test using two legitimate accounts and a third unrelated account: unrelated users must not read or change either couple's data. Test invitations for expiry, reuse, wrong role, and full workspace.
6. Verify a normal CRUD action creates a `security_events` row and that the client cannot insert or delete audit rows.

## Monitoring limitations — read this

`security_events` is an **audit trail for successful database row mutations**, not a full intrusion detection system. It does not detect every rejected API request, failed login, password guessing attempt, bot scan, or network-layer attack. Review Supabase Auth logs and database/API logs, Vercel deployment/logs, and enable provider rate limits/CAPTCHA/WAF where available. Alerting on these provider logs requires provider-side configuration or a trusted server-side/Edge Function; a browser-only dashboard cannot securely monitor its own failed authentication requests.

No website can be guaranteed “unhackable”. The purpose is to reduce attack surface, enforce authorization at the database, make successful changes auditable, and provide visibility for suspicious activity. Keep dependencies updated and test policies before storing sensitive information.

## Key handling

The Supabase anon/publishable key and project URL are intended for frontend use; they are not authorization by themselves. Never put `service_role`, Supabase secret keys, private keys, database passwords, or personal data in GitHub. If a secret was ever committed, remove it from the repository **and rotate/revoke it**; deleting a file in a later commit does not remove it from Git history.

## Database verification queries

Run `database/security-checks.sql` in Supabase SQL Editor after migration. The first query should return zero rows for the listed app tables. Review the policy/function reports, then still perform the two-account/third-account access tests described above.


## Production go-live checklist

- [ ] `assets/js/config.js`, `.env`, `dist/`, and `node_modules/` are not tracked by Git.
- [ ] Vercel Environment Variables contain only `SUPABASE_URL` and anon/publishable `SUPABASE_ANON_KEY`.
- [ ] Supabase Auth Site URL and redirect URLs match the production domain.
- [ ] Run `database/security-checks.sql`; review all returned policies/functions, not just the first query.
- [ ] Test data isolation with two couple accounts and a third unrelated account.
- [ ] Test private notes, private memories, sealed time capsules, invites (expiry/reuse/full couple), and attempted cross-couple reads/writes.
- [ ] Review Supabase Auth logs and Vercel function/build logs after deployment.
- [ ] Confirm no real personal data, exports, `.env`, database backups, or secret keys are in Git history.

A public anon key is expected in the browser and cannot be hidden by Vercel Environment Variables. The security boundary is database RLS, least-privilege grants, secure Auth configuration, and server-side validation where needed.
