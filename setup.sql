create table public.essenthiam_vaults (owner uuid primary key references auth.users(id) on delete cascade, revision bigint not null check (revision > 0), payload text not null check (octet_length(payload) <= 12000000));
alter table public.essenthiam_vaults enable row level security;
revoke all on public.essenthiam_vaults from anon, authenticated;
grant select, insert, update on public.essenthiam_vaults to authenticated;
create policy own_read on public.essenthiam_vaults for select to authenticated using ((select auth.uid()) = owner);
create policy own_insert on public.essenthiam_vaults for insert to authenticated with check ((select auth.uid()) = owner);
create policy own_update on public.essenthiam_vaults for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
