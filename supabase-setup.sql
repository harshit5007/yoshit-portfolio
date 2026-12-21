-- ================================================================
--  PORTFOLIO SETUP — run this ONCE in Supabase → SQL Editor
--
--  BEFORE YOU RUN IT:
--  Change YOUR_ADMIN_EMAIL (line marked  <<< EDIT THIS >>>) to the
--  email you will use to log in to the admin panel.
--  Only that email will be allowed to add / edit / delete anything.
-- ================================================================

-- 1) Who is the admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('harshitk5859@gmail.com');   -- <<< EDIT THIS >>>
$$;

-- 2) Table that stores your projects
create table if not exists public.projects (
  id          bigint generated always as identity primary key,
  title       text   not null,
  description text   not null default '',
  category    text   not null default 'Graphic Design',
  year        text   not null default '',
  color       text   not null default '#182332',
  tags        text[] not null default '{}',
  type        text   not null default 'image' check (type in ('image', 'video')),
  images      text[] not null default '{}',     -- links to the photos (up to 4)
  img         text   not null default '',       -- cover photo link
  yt_url      text   not null default '',       -- YouTube link (video projects)
  created_at  timestamptz not null default now()
);

-- 3) Security rules: everyone can READ, only the admin can WRITE
alter table public.projects enable row level security;

drop policy if exists "Anyone can view projects" on public.projects;
create policy "Anyone can view projects"
  on public.projects for select using (true);

drop policy if exists "Admin can add projects" on public.projects;
create policy "Admin can add projects"
  on public.projects for insert to authenticated with check (public.is_admin());

drop policy if exists "Admin can edit projects" on public.projects;
create policy "Admin can edit projects"
  on public.projects for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin can delete projects" on public.projects;
create policy "Admin can delete projects"
  on public.projects for delete to authenticated using (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 4) Photo storage bucket (public, so visitors can see the photos)
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do update set public = true;

drop policy if exists "Admin can upload photos" on storage.objects;
create policy "Admin can upload photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio' and public.is_admin());

drop policy if exists "Admin can replace photos" on storage.objects;
create policy "Admin can replace photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());

drop policy if exists "Admin can delete photos" on storage.objects;
create policy "Admin can delete photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());
