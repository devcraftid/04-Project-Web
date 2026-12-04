# Implementation status

- Demo/sample data JavaScript has been removed; app records come from Supabase.
- Premium visual pass added: editorial hero, calmer ivory/charcoal/sage palette, polished cards, focus states, reduced-motion support, and responsive share actions.
- Every authenticated app page has WhatsApp Click to Chat and copy-login-link actions. The generic share does not include private account data.
- Showcase Studio lists only `memories.visibility = 'shared'` and lets the user intentionally share a selected memory through WhatsApp.
- Login checks Supabase Auth; users without a complete profile are redirected to onboarding.
- First user can create a couple workspace; second user joins using the UUID shown on the profile page.
- Data-entry pages read/write Supabase rows and support edit/delete.
- Shared tables subscribe to Supabase Postgres Changes and refresh when a row changes; verify the Realtime publication and RLS in the target project.
- Dashboard and recap numbers are computed from stored database records.
- Run the complete `database/schema.sql` in Supabase SQL Editor before testing.
- Read `FEATURE_AUDIT.md` for the per-menu implementation status and remaining production checks. This package has not been end-to-end tested against the user's live Supabase project.
