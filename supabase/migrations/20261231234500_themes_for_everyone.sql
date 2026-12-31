-- Themes for everyone (Z, 2026-12-31): the admin makes them, everybody can pick them. Anyone may read them, signed in or not;
-- only people in "admins" can change them. Who is an admin is set by hand in the database, never from the app.
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.public_themes (
  id text primary key check (id ~ '^p[a-z0-9]{1,24}$'),
  name text not null check (char_length(name) between 1 and 40),
  spec json not null check (octet_length(spec::text) < 20000),   -- the theme's choices, without its pictures
  photo text check (length(photo) < 400000 and photo like 'data:image/jpeg;base64,%'),  -- background picture
  pop text check (length(pop) < 400000 and pop like 'data:image/jpeg;base64,%'),        -- pop-up picture
  created_at timestamptz not null default now()
);
create table public.site_settings (
  key text primary key check (key in ('themes')),                -- themes: {def: the site default, off: ready-made ones taken down}
  value json not null check (octet_length(value::text) < 5000)
);
alter table public.admins enable row level security;
alter table public.public_themes enable row level security;
alter table public.site_settings enable row level security;
create policy "am I an admin" on public.admins for select to authenticated using ((select auth.uid()) = user_id);
create policy "everyone reads themes" on public.public_themes for select to anon, authenticated using (true);
create policy "admins add themes" on public.public_themes for insert to authenticated with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "admins change themes" on public.public_themes for update to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid()))) with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "admins remove themes" on public.public_themes for delete to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "everyone reads settings" on public.site_settings for select to anon, authenticated using (true);
create policy "admins add settings" on public.site_settings for insert to authenticated with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "admins change settings" on public.site_settings for update to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid()))) with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
revoke all on public.admins, public.public_themes, public.site_settings from anon, authenticated;
grant select on public.admins to authenticated;
grant select on public.public_themes, public.site_settings to anon, authenticated;
grant insert, update, delete on public.public_themes to authenticated;
grant insert, update on public.site_settings to authenticated;
