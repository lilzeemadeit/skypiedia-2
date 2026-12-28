-- Each person's saved Skypiedia 2 data (decks, lists, bounty board, stamps, themes) and theme photos.
-- Only the signed-in owner can read or change their own rows.
create table public.states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data json not null check (octet_length(data::text) < 4000000), -- json, not jsonb: keeps the order things were saved in
  v bigint not null default 1,                                    -- goes up by one with every save, so two devices never overwrite each other
  updated_at timestamptz not null default now(),
  prev json,                                                      -- how it looked before the first change in a day, as a safety copy
  prev_at timestamptz
);
create table public.photos (
  user_id uuid not null references auth.users(id) on delete cascade,
  theme text not null check (theme ~ '^t[a-z0-9]{1,24}$'),
  stamp bigint not null,
  data text not null check (length(data) < 400000 and data like 'data:image/jpeg;base64,%'),
  primary key (user_id, theme)
);
alter table public.states enable row level security;
alter table public.photos enable row level security;
create policy "own state: read" on public.states for select to authenticated using ((select auth.uid()) = user_id);
create policy "own state: add" on public.states for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own state: change" on public.states for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own photos: read" on public.photos for select to authenticated using ((select auth.uid()) = user_id);
create policy "own photos: add" on public.photos for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own photos: change" on public.photos for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own photos: remove" on public.photos for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.states, public.photos from anon, authenticated;
grant select on public.states, public.photos to anon; -- no policy for anon, so signed-out visitors get nothing back
grant select, insert (user_id, data, v), update (data, v) on public.states to authenticated;
grant select, insert, update, delete on public.photos to authenticated;

create function public.states_before_update() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if old.prev_at is null or old.prev_at < now() - interval '1 day' then new.prev := old.data; new.prev_at := now(); end if;
  return new;
end $$;
create trigger states_before_update before update on public.states for each row execute function public.states_before_update();

create function public.photos_limit() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.photos p where p.user_id = new.user_id and p.theme <> new.theme) >= 8 then raise exception 'too many photos'; end if;
  return new;
end $$;
create trigger photos_limit before insert on public.photos for each row execute function public.photos_limit();
revoke execute on function public.states_before_update(), public.photos_limit() from public, anon, authenticated;
