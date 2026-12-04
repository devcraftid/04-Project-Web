-- Read-only checks to run in Supabase SQL Editor after the hardening migration.
-- This reports configuration; it does not replace testing with separate authenticated accounts.

-- 1) App tables that do not have RLS enabled (expected: zero rows).
select n.nspname as schema_name, c.relname as table_name,
       c.relrowsecurity as rls_enabled, c.relforcerowsecurity as force_rls
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in (
    'couples','profiles','couple_members','couple_invites','savings_goals','transactions',
    'wishlists','wedding_tasks','events','quests','quiz_sessions','quiz_answers','memories',
    'time_capsules','places','house_ideas','private_notes','activity_log','notifications','security_events'
  )
  and not c.relrowsecurity
order by c.relname;

-- 2) Review the RLS policies currently installed for app tables.
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in (
    'couples','profiles','couple_members','couple_invites','savings_goals','transactions',
    'wishlists','wedding_tasks','events','quests','quiz_sessions','quiz_answers','memories',
    'time_capsules','places','house_ideas','private_notes','activity_log','notifications','security_events'
  )
order by tablename, policyname;

-- 3) Confirm security functions exist with expected signatures.
select n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) as arguments,
       p.prosecdef as security_definer
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('is_couple_member','setup_our_journey_profile','create_our_journey_invite','audit_our_journey_mutation')
order by p.proname;
