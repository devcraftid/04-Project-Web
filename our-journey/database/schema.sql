-- Our Journey starter schema for a private two-person workspace.
-- Run in Supabase SQL Editor. Review policies before production use.

create extension if not exists pgcrypto;

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Our Journey',
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null check (role in ('cowok','cewek')),
  avatar_url text,
  couple_id uuid references public.couples(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.couple_members (
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('cowok','cewek')),
  created_at timestamptz not null default now(),
  primary key (couple_id,user_id),
  unique(user_id)
);

create or replace function public.is_couple_member(target_couple uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.couple_members m
    where m.couple_id = target_couple and m.user_id = auth.uid()
  );
$$;

create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  target_amount numeric(14,2) not null default 0 check (target_amount >= 0),
  target_date date,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  goal_id uuid references public.savings_goals(id) on delete set null,
  title text not null,
  amount numeric(14,2) not null check (amount > 0),
  type text not null check (type in ('income','expense')),
  recorded_by uuid not null references auth.users(id),
  transaction_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  description text,
  category text not null default 'Other',
  estimated_cost numeric(14,2) not null default 0,
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  status text not null default 'dream' check (status in ('dream','planned','achieved')),
  visibility text not null default 'shared' check (visibility in ('shared','private')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wedding_tasks (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  category text,
  assigned_to uuid references auth.users(id),
  due_date date,
  status text not null default 'todo' check (status in ('todo','in_progress','done')),
  notes text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  description text,
  starts_at timestamptz not null,
  category text not null default 'personal',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.quests (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  description text,
  points integer not null default 0 check (points >= 0),
  status text not null default 'active' check (status in ('active','completed')),
  assigned_to uuid references auth.users(id),
  completed_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  questions jsonb not null default '[]'::jsonb,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quiz_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  answers jsonb not null default '[]'::jsonb,
  submitted_at timestamptz not null default now(),
  unique(session_id,user_id)
);

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  note text,
  memory_date date,
  media_path text,
  category text not null default 'moment',
  visibility text not null default 'shared' check (visibility in ('shared','private')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.time_capsules (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  message text not null,
  recipient_user_id uuid references auth.users(id),
  opens_at timestamptz not null,
  visibility text not null default 'recipient' check (visibility in ('recipient','shared')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  location_text text,
  latitude double precision,
  longitude double precision,
  note text,
  visited boolean not null default false,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.house_ideas (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  room text not null,
  title text not null,
  reference_url text,
  estimated_cost numeric(14,2) not null default 0,
  note text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.private_notes (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Private note',
  body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  summary text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  recipient_user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- RLS on all tables
alter table public.couples enable row level security;
alter table public.profiles enable row level security;
alter table public.couple_members enable row level security;
alter table public.savings_goals enable row level security;
alter table public.transactions enable row level security;
alter table public.wishlists enable row level security;
alter table public.wedding_tasks enable row level security;
alter table public.events enable row level security;
alter table public.quests enable row level security;
alter table public.quiz_sessions enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.memories enable row level security;
alter table public.time_capsules enable row level security;
alter table public.places enable row level security;
alter table public.house_ideas enable row level security;
alter table public.private_notes enable row level security;
alter table public.activity_log enable row level security;
alter table public.notifications enable row level security;

-- Member-scoped policies for shared tables.
drop policy if exists "couples members can read own couple" on public.couples;
drop policy if exists "profiles can read own profile or partner in same couple" on public.profiles;
drop policy if exists "profiles update own profile" on public.profiles;
drop policy if exists "members can read members in own couple" on public.couple_members;
create policy "couples members can read own couple" on public.couples for select using (public.is_couple_member(id));
create policy "profiles can read own profile or partner in same couple" on public.profiles for select using (id = auth.uid() or (couple_id is not null and public.is_couple_member(couple_id)));
create policy "profiles update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "members can read members in own couple" on public.couple_members for select using (public.is_couple_member(couple_id));


-- Idempotent policies for shared tables.
-- Most tables use created_by. Special cases:
-- transactions -> recorded_by; activity_log -> actor_id; notifications -> recipient_user_id.
do $$
declare t text;
begin
  -- Standard tables with created_by.
  foreach t in array array[
    'savings_goals','wishlists','wedding_tasks','events','quests',
    'quiz_sessions','memories','time_capsules','places','house_ideas'
  ] loop
    execute format('drop policy if exists %I on public.%I', 'members select ' || t, t);
    execute format('drop policy if exists %I on public.%I', 'members insert ' || t, t);
    execute format('drop policy if exists %I on public.%I', 'members update ' || t, t);
    execute format('drop policy if exists %I on public.%I', 'members delete ' || t, t);
    execute format('create policy %I on public.%I for select using (public.is_couple_member(couple_id))', 'members select ' || t, t);
    execute format('create policy %I on public.%I for insert with check (public.is_couple_member(couple_id) and created_by = auth.uid())', 'members insert ' || t, t);
    execute format('create policy %I on public.%I for update using (public.is_couple_member(couple_id)) with check (public.is_couple_member(couple_id))', 'members update ' || t, t);
    execute format('create policy %I on public.%I for delete using (public.is_couple_member(couple_id))', 'members delete ' || t, t);
  end loop;

  -- Transactions use recorded_by, not created_by.
  drop policy if exists "members select transactions" on public.transactions;
  drop policy if exists "members insert transactions" on public.transactions;
  drop policy if exists "members update transactions" on public.transactions;
  drop policy if exists "members delete transactions" on public.transactions;
  create policy "members select transactions" on public.transactions for select using (public.is_couple_member(couple_id));
  create policy "members insert transactions" on public.transactions for insert with check (public.is_couple_member(couple_id) and recorded_by = auth.uid());
  create policy "members update transactions" on public.transactions for update using (public.is_couple_member(couple_id)) with check (public.is_couple_member(couple_id));
  create policy "members delete transactions" on public.transactions for delete using (public.is_couple_member(couple_id));

  -- Activity log uses actor_id, not created_by.
  drop policy if exists "members select activity_log" on public.activity_log;
  drop policy if exists "members insert activity_log" on public.activity_log;
  drop policy if exists "members update activity_log" on public.activity_log;
  drop policy if exists "members delete activity_log" on public.activity_log;
  create policy "members select activity_log" on public.activity_log for select using (public.is_couple_member(couple_id));
  create policy "members insert activity_log" on public.activity_log for insert with check (public.is_couple_member(couple_id) and (actor_id is null or actor_id = auth.uid()));
  create policy "members update activity_log" on public.activity_log for update using (public.is_couple_member(couple_id)) with check (public.is_couple_member(couple_id));
  create policy "members delete activity_log" on public.activity_log for delete using (public.is_couple_member(couple_id));

  -- Notifications have no created_by column; any member may create a notification
  -- for a user belonging to the same couple.
  drop policy if exists "members select notifications" on public.notifications;
  drop policy if exists "members insert notifications" on public.notifications;
  drop policy if exists "members update notifications" on public.notifications;
  drop policy if exists "members delete notifications" on public.notifications;
  create policy "members select notifications" on public.notifications for select using (
    public.is_couple_member(couple_id) and (recipient_user_id is null or recipient_user_id = auth.uid()
      or exists (select 1 from public.couple_members cm where cm.couple_id = notifications.couple_id and cm.user_id = notifications.recipient_user_id))
  );
  create policy "members insert notifications" on public.notifications for insert with check (
    public.is_couple_member(couple_id) and (recipient_user_id is null
      or exists (select 1 from public.couple_members cm where cm.couple_id = notifications.couple_id and cm.user_id = notifications.recipient_user_id))
  );
  create policy "members update notifications" on public.notifications for update using (
    public.is_couple_member(couple_id) and (recipient_user_id is null or recipient_user_id = auth.uid())
  ) with check (public.is_couple_member(couple_id) and (recipient_user_id is null or recipient_user_id = auth.uid()));
  create policy "members delete notifications" on public.notifications for delete using (
    public.is_couple_member(couple_id) and (recipient_user_id is null or recipient_user_id = auth.uid())
  );
end $$;

-- Private notes are only readable/editable by their owner, even though they belong to a couple.
drop policy if exists "users read own private notes" on public.private_notes;
drop policy if exists "users insert own private notes" on public.private_notes;
drop policy if exists "users update own private notes" on public.private_notes;
drop policy if exists "users delete own private notes" on public.private_notes;
create policy "users read own private notes" on public.private_notes for select using (user_id = auth.uid() and public.is_couple_member(couple_id));
create policy "users insert own private notes" on public.private_notes for insert with check (user_id = auth.uid() and public.is_couple_member(couple_id));
create policy "users update own private notes" on public.private_notes for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users delete own private notes" on public.private_notes for delete using (user_id = auth.uid());

-- Quiz answers: each person can only read/write their own answers. For a production quiz reveal flow,
-- add a secure server-side function to reveal answers only after both users submit.
drop policy if exists "users read own quiz answers" on public.quiz_answers;
drop policy if exists "users insert own quiz answers" on public.quiz_answers;
drop policy if exists "users update own quiz answers" on public.quiz_answers;
create policy "users read own quiz answers" on public.quiz_answers for select using (user_id = auth.uid());
create policy "users insert own quiz answers" on public.quiz_answers for insert with check (user_id = auth.uid());
create policy "users update own quiz answers" on public.quiz_answers for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Quiz answers need couple membership via session relation; tighten access with helper policies.
drop policy if exists "members read quiz sessions" on public.quiz_sessions;
create policy "members read quiz sessions" on public.quiz_sessions for select using (public.is_couple_member(couple_id));

-- Note: time_capsules require recipient/date privacy beyond generic couple membership.
-- Before production, replace generic time_capsules policies with recipient-aware policies and a
-- secure RPC/server function that only returns message content once opens_at <= now().
-- The generic policies above are intentionally a starter scaffold and are NOT sufficient for
-- truly sealed message content. See SETUP.md and README.md.

-- Storage setup:
-- Create a private bucket named `memories` in Supabase Storage.
-- Add storage policies so objects are only accessible to users in the matching couple.
-- Do not make private photos public.


-- =========================================================
-- Our Journey: profile onboarding, private rows, and realtime
-- =========================================================

-- A new account must complete its profile and either create or join a couple workspace.
create or replace function public.setup_our_journey_profile(
  p_display_name text,
  p_role text,
  p_couple_id uuid default null,
  p_create_couple boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_couple uuid;
  v_count integer;
  v_same_role integer;
  v_existing_couple uuid;
begin
  if v_user is null then
    raise exception 'Kamu harus login terlebih dahulu.';
  end if;
  if p_display_name is null or length(trim(p_display_name)) < 2 then
    raise exception 'Nama lengkap minimal 2 karakter.';
  end if;
  if p_role not in ('cowok','cewek') then
    raise exception 'Peran harus Cowok atau Cewek.';
  end if;

  -- If membership already exists, repair/update the profile instead of creating a second workspace.
  select couple_id into v_existing_couple
  from public.couple_members where user_id = v_user limit 1;

  if v_existing_couple is not null then
    v_couple := v_existing_couple;
    update public.couple_members set role = p_role
      where user_id = v_user and couple_id = v_couple;
  elsif p_create_couple then
    insert into public.couples(name) values ('Our Journey') returning id into v_couple;
    insert into public.couple_members(couple_id,user_id,role)
      values (v_couple,v_user,p_role);
  else
    if p_couple_id is null then
      raise exception 'Masukkan kode ruang pasangan atau pilih buat ruang baru.';
    end if;
    perform 1 from public.couples where id = p_couple_id;
    if not found then
      raise exception 'Kode ruang tidak ditemukan. Periksa kembali kode yang diberikan pasangan.';
    end if;
    select count(*) into v_count from public.couple_members where couple_id = p_couple_id;
    if v_count >= 2 then
      raise exception 'Ruang pasangan sudah berisi dua akun.';
    end if;
    select count(*) into v_same_role from public.couple_members
      where couple_id = p_couple_id and role = p_role;
    if v_same_role > 0 then
      raise exception 'Peran tersebut sudah digunakan akun pasangan. Pilih peran yang berbeda.';
    end if;
    v_couple := p_couple_id;
    insert into public.couple_members(couple_id,user_id,role)
      values (v_couple,v_user,p_role);
  end if;

  insert into public.profiles(id,display_name,role,couple_id,updated_at)
    values (v_user,trim(p_display_name),p_role,v_couple,now())
  on conflict (id) do update set
    display_name = excluded.display_name,
    role = excluded.role,
    couple_id = excluded.couple_id,
    updated_at = now();

  return v_couple;
end;
$$;

revoke all on function public.setup_our_journey_profile(text,text,uuid,boolean) from public;
grant execute on function public.setup_our_journey_profile(text,text,uuid,boolean) to authenticated;

-- Private wishlist/memory rows are visible only to their creator.
drop policy if exists "members select wishlists" on public.wishlists;
drop policy if exists "members insert wishlists" on public.wishlists;
drop policy if exists "members update wishlists" on public.wishlists;
drop policy if exists "members delete wishlists" on public.wishlists;
create policy "members select wishlists" on public.wishlists for select
  using (public.is_couple_member(couple_id) and (visibility = 'shared' or created_by = auth.uid()));
create policy "members insert wishlists" on public.wishlists for insert
  with check (public.is_couple_member(couple_id) and created_by = auth.uid());
create policy "members update wishlists" on public.wishlists for update
  using (public.is_couple_member(couple_id) and (visibility = 'shared' or created_by = auth.uid()))
  with check (public.is_couple_member(couple_id) and (visibility = 'shared' or created_by = auth.uid()));
create policy "members delete wishlists" on public.wishlists for delete
  using (public.is_couple_member(couple_id) and (visibility = 'shared' or created_by = auth.uid()));

drop policy if exists "members select memories" on public.memories;
drop policy if exists "members insert memories" on public.memories;
drop policy if exists "members update memories" on public.memories;
drop policy if exists "members delete memories" on public.memories;
create policy "members select memories" on public.memories for select
  using (public.is_couple_member(couple_id) and (visibility = 'shared' or created_by = auth.uid()));
create policy "members insert memories" on public.memories for insert
  with check (public.is_couple_member(couple_id) and created_by = auth.uid());
create policy "members update memories" on public.memories for update
  using (public.is_couple_member(couple_id) and (visibility = 'shared' or created_by = auth.uid()))
  with check (public.is_couple_member(couple_id) and (visibility = 'shared' or created_by = auth.uid()));
create policy "members delete memories" on public.memories for delete
  using (public.is_couple_member(couple_id) and (visibility = 'shared' or created_by = auth.uid()));

-- Time-capsule messages are not readable by the recipient until their opening time.
drop policy if exists "members select time_capsules" on public.time_capsules;
create policy "members select time_capsules" on public.time_capsules for select
  using (
    public.is_couple_member(couple_id)
    and (
      created_by = auth.uid()
      or (
        opens_at <= now()
        and (visibility = 'shared' or recipient_user_id is null or recipient_user_id = auth.uid())
      )
    )
  );

-- Enable Supabase Realtime for the shared tables. Safe to run repeatedly.
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array[
      'profiles','transactions','savings_goals','wishlists','wedding_tasks','events',
      'quests','quiz_sessions','memories','time_capsules','places','house_ideas',
      'private_notes','activity_log','notifications'
    ] loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
      ) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end $$;
-- Our Journey production security hardening migration
-- Run after database/schema.sql in Supabase SQL Editor.
-- This migration intentionally uses invitation tokens instead of exposing a joinable couple UUID.

create extension if not exists pgcrypto;

-- Harden membership helper. Keep it callable by authenticated clients because RLS policies use it.
create or replace function public.is_couple_member(target_couple uuid)
returns boolean
language sql
stable
security definer
set search_path = public, extensions, pg_temp
as $$
  select exists (
    select 1 from public.couple_members m
    where m.couple_id = target_couple and m.user_id = auth.uid()
  );
$$;
revoke all on function public.is_couple_member(uuid) from public, anon;
grant execute on function public.is_couple_member(uuid) to authenticated;

-- One-time, expiring invite tokens. Only hashes are stored in the database.
create table if not exists public.couple_invites (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  token_hash text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid references auth.users(id) on delete set null
);
alter table public.couple_invites enable row level security;
revoke all on public.couple_invites from anon, authenticated;

-- Audit events are written by a SECURITY DEFINER trigger, never directly by browser clients.
create table if not exists public.security_events (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default now(),
  actor_id uuid references auth.users(id) on delete set null,
  couple_id uuid references public.couples(id) on delete set null,
  event_type text not null check (event_type in ('data_insert','data_update','data_delete')),
  table_name text not null,
  row_id text
);
create index if not exists security_events_couple_time_idx on public.security_events(couple_id, occurred_at desc);
create index if not exists security_events_actor_time_idx on public.security_events(actor_id, occurred_at desc);
alter table public.security_events enable row level security;
revoke all on public.security_events from anon, authenticated;
grant select on public.security_events to authenticated;
drop policy if exists "members read security events" on public.security_events;
create policy "members read security events" on public.security_events for select
  using (actor_id = auth.uid() or (couple_id is not null and public.is_couple_member(couple_id)));

create or replace function public.audit_our_journey_mutation()
returns trigger
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_row jsonb;
  v_couple uuid;
  v_id text;
  v_event text;
begin
  if tg_op = 'DELETE' then
    v_row := to_jsonb(old);
    v_event := 'data_delete';
  elsif tg_op = 'UPDATE' then
    v_row := to_jsonb(new);
    v_event := 'data_update';
  else
    v_row := to_jsonb(new);
    v_event := 'data_insert';
  end if;

  begin v_couple := nullif(v_row->>'couple_id','')::uuid;
  exception when others then v_couple := null;
  end;
  if v_couple is null and tg_table_name = 'couples' then
    begin v_couple := nullif(v_row->>'id','')::uuid;
    exception when others then v_couple := null;
    end;
  end if;
  v_id := v_row->>'id';

  insert into public.security_events(actor_id, couple_id, event_type, table_name, row_id)
  values (auth.uid(), v_couple, v_event, tg_table_name, v_id);

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.audit_our_journey_mutation() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array[
    'couples','profiles','couple_members','savings_goals','transactions','wishlists',
    'wedding_tasks','events','quests','quiz_sessions','quiz_answers','memories',
    'time_capsules','places','house_ideas','private_notes','activity_log','notifications'
  ] loop
    execute format('drop trigger if exists oj_security_audit on public.%I', t);
    execute format('create trigger oj_security_audit after insert or update or delete on public.%I for each row execute function public.audit_our_journey_mutation()', t);
  end loop;
end $$;

-- Prevent authenticated users from moving records between workspaces or rewriting ownership.
create or replace function public.prevent_our_journey_tenant_reassignment()
returns trigger
language plpgsql
security invoker
set search_path = public, extensions, pg_temp
as $$
declare k text;
begin
  if tg_op = 'UPDATE' and auth.role() = 'authenticated' then
    if to_jsonb(old) ? 'couple_id' and (to_jsonb(old)->>'couple_id') is distinct from (to_jsonb(new)->>'couple_id') then
      raise exception 'Perpindahan ruang tidak diizinkan.' using errcode = '42501';
    end if;
    foreach k in array array['created_by','recorded_by','actor_id','user_id','recipient_user_id'] loop
      if to_jsonb(old) ? k and (to_jsonb(old)->>k) is distinct from (to_jsonb(new)->>k) then
        raise exception 'Kolom kepemilikan tidak dapat diubah.' using errcode = '42501';
      end if;
    end loop;
  end if;
  return new;
end;
$$;
revoke all on function public.prevent_our_journey_tenant_reassignment() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array[
    'savings_goals','transactions','wishlists','wedding_tasks','events','quests',
    'quiz_sessions','memories','time_capsules','places','house_ideas','private_notes',
    'activity_log','notifications'
  ] loop
    execute format('drop trigger if exists oj_prevent_tenant_reassignment on public.%I', t);
    execute format('create trigger oj_prevent_tenant_reassignment before update on public.%I for each row execute function public.prevent_our_journey_tenant_reassignment()', t);
  end loop;
end $$;

-- Do not allow authenticated users to change membership rows directly.
drop policy if exists "members can read members in own couple" on public.couple_members;
create policy "members can read members in own couple" on public.couple_members for select using (public.is_couple_member(couple_id));
drop policy if exists "couple members no direct insert" on public.couple_members;
drop policy if exists "couple members no direct update" on public.couple_members;
drop policy if exists "couple members no direct delete" on public.couple_members;
revoke insert, update, delete on public.couple_members from anon, authenticated;

-- Replace the old UUID-based onboarding RPC with token-based onboarding.
drop function if exists public.setup_our_journey_profile(text, text, uuid, boolean);
drop function if exists public.setup_our_journey_profile(uuid, boolean, text, text);

create or replace function public.create_our_journey_invite()
returns table(invite_token text, expires_at timestamptz)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_couple uuid;
  v_count integer;
  v_token text;
  v_expires timestamptz := now() + interval '24 hours';
begin
  if v_user is null then raise exception 'Kamu harus login terlebih dahulu.'; end if;
  select couple_id into v_couple from public.couple_members where user_id = v_user limit 1;
  if v_couple is null then raise exception 'Akun belum terhubung ke ruang pasangan.'; end if;
  select count(*) into v_count from public.couple_members where couple_id = v_couple;
  if v_count >= 2 then raise exception 'Ruang pasangan sudah memiliki dua anggota.'; end if;
  v_token := encode(gen_random_bytes(32), 'hex');
  insert into public.couple_invites(couple_id,token_hash,created_by,expires_at)
  values (v_couple, encode(digest(v_token,'sha256'),'hex'), v_user, v_expires);
  return query select v_token, v_expires;
end;
$$;
revoke all on function public.create_our_journey_invite() from public, anon;
grant execute on function public.create_our_journey_invite() to authenticated;

-- Harden access to the private notes and sealed capsules, and remove direct write access to audit records.
drop policy if exists "users update own private notes" on public.private_notes;
create policy "users update own private notes" on public.private_notes for update
  using (user_id = auth.uid() and public.is_couple_member(couple_id))
  with check (user_id = auth.uid() and public.is_couple_member(couple_id));
drop policy if exists "users delete own private notes" on public.private_notes;
create policy "users delete own private notes" on public.private_notes for delete
  using (user_id = auth.uid() and public.is_couple_member(couple_id));

-- Supabase Auth logs remain the authoritative source for failed logins and auth-level abuse.
-- security_events records successful database row mutations only; it is not an IDS/WAF.

notify pgrst, 'reload schema';

-- Prevent browser clients from changing a profile's identity or moving it to another couple.
create or replace function public.protect_profile_identity_fields()
returns trigger
language plpgsql
security invoker
set search_path = public, extensions, pg_temp
as $$
begin
  if auth.role() = 'authenticated'
     and (old.id is distinct from new.id
       or old.role is distinct from new.role
       or old.couple_id is distinct from new.couple_id)
     and coalesce(current_setting('our_journey.profile_setup', true), '') <> 'true' then
    raise exception 'Identitas profil dan ruang pasangan hanya dapat diubah melalui proses pengaturan resmi.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.protect_profile_identity_fields() from public, anon, authenticated;
drop trigger if exists oj_protect_profile_identity on public.profiles;
create trigger oj_protect_profile_identity before update on public.profiles
for each row execute function public.protect_profile_identity_fields();

-- The onboarding RPC alone may complete or repair profile membership fields.
create or replace function public.setup_our_journey_profile(
  p_display_name text,
  p_role text,
  p_invite_token text default null,
  p_create_couple boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_couple uuid;
  v_count integer;
  v_same_role integer;
  v_existing_role text;
  v_token_hash text;
  v_invite public.couple_invites%rowtype;
begin
  if v_user is null then raise exception 'Kamu harus login terlebih dahulu.'; end if;
  if p_display_name is null or length(trim(p_display_name)) < 2 or length(trim(p_display_name)) > 80 then
    raise exception 'Nama harus berisi 2 sampai 80 karakter.';
  end if;
  if p_role not in ('cowok','cewek') then raise exception 'Peran harus Cowok atau Cewek.'; end if;

  select cm.couple_id, cm.role into v_couple, v_existing_role
  from public.couple_members cm where cm.user_id = v_user limit 1;

  if v_couple is not null then
    p_role := v_existing_role;
  elsif coalesce(p_create_couple, false) then
    insert into public.couples(name) values ('Our Journey') returning id into v_couple;
    insert into public.couple_members(couple_id,user_id,role) values (v_couple,v_user,p_role);
  else
    if p_invite_token is null or length(trim(p_invite_token)) < 32 then
      raise exception 'Masukkan kode undangan dari pasangan.';
    end if;
    v_token_hash := encode(digest(trim(p_invite_token), 'sha256'), 'hex');
    select * into v_invite from public.couple_invites
      where token_hash = v_token_hash and used_at is null and expires_at > now()
      for update;
    if not found then raise exception 'Kode undangan tidak valid, sudah dipakai, atau kedaluwarsa.'; end if;
    select count(*) into v_count from public.couple_members where couple_id = v_invite.couple_id;
    if v_count >= 2 then raise exception 'Ruang pasangan sudah berisi dua akun.'; end if;
    select count(*) into v_same_role from public.couple_members where couple_id = v_invite.couple_id and role = p_role;
    if v_same_role > 0 then raise exception 'Pilih peran yang berbeda dari pasangan.'; end if;
    v_couple := v_invite.couple_id;
    insert into public.couple_members(couple_id,user_id,role) values (v_couple,v_user,p_role);
    update public.couple_invites set used_at = now(), used_by = v_user where id = v_invite.id;
  end if;

  perform set_config('our_journey.profile_setup', 'true', true);
  insert into public.profiles(id,display_name,role,couple_id,updated_at)
  values (v_user,trim(p_display_name),p_role,v_couple,now())
  on conflict (id) do update set
    display_name = excluded.display_name,
    role = excluded.role,
    couple_id = excluded.couple_id,
    updated_at = now();
  return v_couple;
end;
$$;
revoke all on function public.setup_our_journey_profile(text,text,text,boolean) from public, anon;
grant execute on function public.setup_our_journey_profile(text,text,text,boolean) to authenticated;

-- Only capsule authors may modify or delete their capsule; sealed content remains protected by SELECT policy.
drop policy if exists "members update time_capsules" on public.time_capsules;
create policy "authors update own time_capsules" on public.time_capsules for update
  using (created_by = auth.uid() and public.is_couple_member(couple_id))
  with check (created_by = auth.uid() and public.is_couple_member(couple_id));
drop policy if exists "members delete time_capsules" on public.time_capsules;
create policy "authors delete own time_capsules" on public.time_capsules for delete
  using (created_by = auth.uid() and public.is_couple_member(couple_id));

notify pgrst, 'reload schema';

-- Quiz answers must belong to a quiz session in the authenticated user's own couple.
drop policy if exists "users read own quiz answers" on public.quiz_answers;
create policy "users read own quiz answers" on public.quiz_answers for select
  using (user_id = auth.uid() and exists (
    select 1 from public.quiz_sessions qs
    where qs.id = quiz_answers.session_id and public.is_couple_member(qs.couple_id)
  ));
drop policy if exists "users insert own quiz answers" on public.quiz_answers;
create policy "users insert own quiz answers" on public.quiz_answers for insert
  with check (user_id = auth.uid() and exists (
    select 1 from public.quiz_sessions qs
    where qs.id = quiz_answers.session_id and public.is_couple_member(qs.couple_id)
  ));
drop policy if exists "users update own quiz answers" on public.quiz_answers;
create policy "users update own quiz answers" on public.quiz_answers for update
  using (user_id = auth.uid() and exists (
    select 1 from public.quiz_sessions qs
    where qs.id = quiz_answers.session_id and public.is_couple_member(qs.couple_id)
  ))
  with check (user_id = auth.uid() and exists (
    select 1 from public.quiz_sessions qs
    where qs.id = quiz_answers.session_id and public.is_couple_member(qs.couple_id)
  ));

notify pgrst, 'reload schema';
