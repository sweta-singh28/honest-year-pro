-- Honest Year database.
-- Paste this into Supabase > SQL Editor and choose Run. It is safe to run again.

-- One saved year per account.
create table if not exists public.saved_years (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null check (octet_length(state::text) < 3000000),
  saved_at timestamptz not null default now()
);

-- At most one public story per account. Its id is the secret part of the link.
create table if not exists public.shared_stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  year integer not null,
  story jsonb not null check (octet_length(story::text) < 200000),
  shared_at timestamptz not null default now()
);

-- Signed-out visitors can't touch either table. Owners reach only their own rows.
alter table public.saved_years enable row level security;
alter table public.shared_stories enable row level security;

revoke all on public.saved_years, public.shared_stories from anon, authenticated;
grant select, insert, update, delete on public.saved_years, public.shared_stories to authenticated;

drop policy if exists "Owners manage their saved year" on public.saved_years;
create policy "Owners manage their saved year" on public.saved_years
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners manage their shared story" on public.shared_stories;
create policy "Owners manage their shared story" on public.shared_stories
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Opens one story by its exact link. Links can't be listed or searched.
create or replace function public.shared_story(link_id uuid)
returns table (year integer, story jsonb)
language sql stable security definer set search_path = ''
as $$
  select s.year, s.story from public.shared_stories s where s.id = link_id;
$$;
revoke all on function public.shared_story(uuid) from public;
grant execute on function public.shared_story(uuid) to anon, authenticated;

-- Lets people delete their own account. Their saved year and story go with it.
create or replace function public.delete_my_account()
returns void
language sql security definer set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
