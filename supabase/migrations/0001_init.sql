-- Understory schema. Row-level security is on for every table: a student can reach only their own rows.
create table public.student_state (
  user_id uuid primary key references auth.users on delete cascade,
  state jsonb not null check (octet_length(state::text) < 600000),
  updated_at timestamptz not null default now()
);
create table public.alert_prefs (
  user_id uuid primary key references auth.users on delete cascade,
  enabled boolean not null default false,
  frequency text not null default 'weekly' check (frequency in ('daily','weekly','monthly')),
  kinds text[] not null default '{}', fields text[] not null default '{}', regions text[] not null default '{}',
  times text[] not null default '{}', searches text[] not null default '{}', saved text[] not null default '{}',
  free_only boolean not null default true, deadline_reminders boolean not null default true,
  grade int not null check (grade between 8 and 12), county text
);
-- Kept apart from alert_prefs so a student's browser can never write it.
create table public.unsubscribe_tokens (user_id uuid primary key references auth.users on delete cascade, token uuid not null unique default gen_random_uuid());
create table public.opportunities (
  id text primary key, t text not null, org text not null, kind text not null, f text[] not null, g int[] not null,
  region text not null, cost text not null, deadline date, url text not null, status text not null check (status in ('dated','listed')),
  "when" text not null, res text[], checked_on date, added_at timestamptz not null default now()
);
-- One row per student per day makes sending idempotent: a repeated cron run cannot send twice.
create table public.digest_log (user_id uuid not null references auth.users on delete cascade, sent_on date not null, opp_ids text[] not null default '{}', primary key (user_id, sent_on));
create table public.ai_usage (user_id uuid not null references auth.users on delete cascade, day date not null, turns int not null default 0, primary key (user_id, day));

alter table public.student_state enable row level security;
alter table public.alert_prefs enable row level security;
alter table public.unsubscribe_tokens enable row level security;
alter table public.opportunities enable row level security;
alter table public.digest_log enable row level security;
alter table public.ai_usage enable row level security;
create policy "own state" on public.student_state for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own alerts" on public.alert_prefs for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "directory is public" on public.opportunities for select to anon, authenticated using (true);
-- unsubscribe_tokens, digest_log and ai_usage have no policies on purpose: only the server's service role reaches them.
grant select, insert, update, delete on public.student_state, public.alert_prefs to authenticated;
grant select on public.opportunities to anon, authenticated;
grant all on all tables in schema public to service_role;

-- Counts one advisor message and says whether the student is under the daily limit.
create function public.take_ai_turn(uid uuid, max_turns int) returns boolean language sql security definer set search_path = '' as $$
  with u as (insert into public.ai_usage as a (user_id, day, turns) values (uid, current_date, 1)
    on conflict (user_id, day) do update set turns = a.turns + 1 where a.turns < max_turns returning 1)
  select exists (select 1 from u);
$$;
revoke all on function public.take_ai_turn(uuid, int) from public, anon, authenticated;
grant execute on function public.take_ai_turn(uuid, int) to service_role;

create function public.delete_my_account() returns void language sql security definer set search_path = '' as $$ delete from auth.users where id = auth.uid(); $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
