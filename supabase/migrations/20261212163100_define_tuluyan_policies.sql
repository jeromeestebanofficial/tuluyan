begin;

-- Keep RLS predicates out of the Data API. Definers read authoritative rows
-- without re-entering their policies. Every relation is schema-qualified.
create schema private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create function private.current_owner_id()
returns uuid
language sql stable security definer set search_path = ''
as $$
    select id from public.owners where user_id = (select auth.uid());
$$;

create function private.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
    select exists (
        select 1 from public.profiles
        where user_id = (select auth.uid()) and role = 'admin'
    );
$$;

create function private.is_published_house(lookup_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
    select exists (
        select 1 from public.houses where id = lookup_id and is_published
    );
$$;

create function private.is_published_room(lookup_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
    select exists (
        select 1
        from public.rooms as room
        join public.houses as house on house.id = room.house_id
        where room.id = lookup_id and room.is_published and house.is_published
    );
$$;

-- A visit verifies the property described when the admin visited it.
create function private.clear_house_visit()
returns trigger
language plpgsql set search_path = ''
as $$
begin
    new.admin_visited_at := null;
    return new;
end;
$$;

create trigger clear_house_visit_after_identity_change
before update of name, city, barangay, landmark on public.houses
for each row
when ((old.name, old.city, old.barangay, old.landmark)
    is distinct from (new.name, new.city, new.barangay, new.landmark))
execute function private.clear_house_visit();

revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.current_owner_id(), private.is_admin() to authenticated;
grant execute on function private.is_published_house(uuid), private.is_published_room(uuid) to anon, authenticated;

-- Reset Supabase's default table grants before assigning application access.
revoke all on table
    public.owners, public.profiles, public.houses, public.rooms, public.beds,
    public.tenants, public.payments, public.photos, public.inquiry_events
    from public, anon, authenticated;

grant select on public.houses, public.rooms, public.beds, public.photos to anon, authenticated;
grant select, insert, update, delete on public.owners, public.rooms, public.beds,
    public.tenants, public.payments, public.photos, public.inquiry_events to authenticated;
grant select on public.profiles to authenticated;

-- Only the admin RPC or a trusted database operator can set admin_visited_at.
grant insert (id, owner_id, slug, name, city, barangay, landmark, school, gender_policy,
    description, amenities, house_rules, vacancy_confirmed_on, is_published)
    on public.houses to authenticated;
grant update (slug, name, city, barangay, landmark, school, gender_policy,
    description, amenities, house_rules, vacancy_confirmed_on, is_published)
    on public.houses to authenticated;
grant delete on public.houses to authenticated;

grant select, insert, update, delete on
    public.owners, public.profiles, public.houses, public.rooms, public.beds,
    public.tenants, public.payments, public.photos, public.inquiry_events
    to service_role;

create policy owners_self on public.owners
    for all to authenticated using (user_id = (select auth.uid()))
    with check (user_id = (select auth.uid()));
create policy profiles_self_read on public.profiles
    for select to authenticated using (user_id = (select auth.uid()));

create policy houses_owner on public.houses
    for all to authenticated using (owner_id = (select private.current_owner_id()))
    with check (owner_id = (select private.current_owner_id()));
create policy rooms_owner on public.rooms
    for all to authenticated using (owner_id = (select private.current_owner_id()))
    with check (owner_id = (select private.current_owner_id()));
create policy beds_owner on public.beds
    for all to authenticated using (owner_id = (select private.current_owner_id()))
    with check (owner_id = (select private.current_owner_id()));
create policy tenants_owner on public.tenants
    for all to authenticated using (owner_id = (select private.current_owner_id()))
    with check (owner_id = (select private.current_owner_id()));
create policy payments_owner on public.payments
    for all to authenticated using (owner_id = (select private.current_owner_id()))
    with check (owner_id = (select private.current_owner_id()));
create policy photos_owner on public.photos
    for all to authenticated using (owner_id = (select private.current_owner_id()))
    with check (owner_id = (select private.current_owner_id()));
create policy inquiry_events_owner on public.inquiry_events
    for all to authenticated using (owner_id = (select private.current_owner_id()))
    with check (owner_id = (select private.current_owner_id()));

create policy houses_public_read on public.houses
    for select to anon, authenticated using (is_published);
create policy rooms_public_read on public.rooms
    for select to anon, authenticated using (is_published and private.is_published_house(house_id));
create policy beds_public_read on public.beds
    for select to anon, authenticated using (is_published and private.is_published_room(room_id));
create policy photos_public_read on public.photos
    for select to anon, authenticated using (is_published and private.is_published_house(house_id));

create policy houses_admin_review on public.houses
    for select to authenticated using ((select private.is_admin()));

create function public.record_house_visit(house_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
    if not private.is_admin() then
        raise insufficient_privilege using message = 'Only an admin can record an in-person visit';
    end if;

    update public.houses set admin_visited_at = now() where id = house_id;
    if not found then
        raise no_data_found using message = 'House not found';
    end if;
end;
$$;

revoke execute on function public.record_house_visit(uuid) from public, anon, authenticated;
grant execute on function public.record_house_visit(uuid) to authenticated;

commit;
