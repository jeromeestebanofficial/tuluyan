-- Run as the database operator against a freshly reset local Supabase database.
-- psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/rls-checks.sql
-- Expected: the final PASS row. A failed assertion raises an error.
begin;

do $$
begin
    if exists (
        select 1
        from pg_class
        where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity
    ) then
        raise exception 'A public table is missing RLS';
    end if;
end;
$$;

-- Deliberately publish descendants under an unpublished house and room.
insert into public.houses (id, owner_id, slug, name, barangay, landmark, school, gender_policy, description)
select '30000000-0000-4000-8000-000000000099', owner_id, 'draft-demo-house', 'Draft demo house',
    barangay, landmark, school, gender_policy, description
from public.houses where slug = 'sampaguita-house';

insert into public.rooms (id, owner_id, house_id, label, is_published)
values
    ('40000000-0000-4000-8000-000000000098', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'Draft', false),
    ('40000000-0000-4000-8000-000000000099', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000099', 'Published', true);

insert into public.beds (id, owner_id, room_id, label, monthly_rent_centavos, is_published)
values
    ('70000000-0000-4000-8000-000000000097', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', 'Draft', 250000, false),
    ('70000000-0000-4000-8000-000000000098', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000098', 'Published', 250000, true),
    ('70000000-0000-4000-8000-000000000099', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000099', 'Published', 250000, true);

insert into public.photos (owner_id, house_id, url, alt_text, is_published)
values
    ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'https://example.invalid/public', 'Published fixture', true),
    ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'https://example.invalid/draft-photo', 'Draft fixture', false),
    ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000099', 'https://example.invalid/draft-house', 'Published fixture under draft house', true);

-- Anonymous access exposes exactly the published catalog and no private tables.
set local role anon;
do $$
begin
    if (select count(*) from public.houses) <> 3
        or (select count(*) from public.rooms) <> 4
        or (select count(*) from public.beds) <> 12
        or (select array_agg(url) from public.photos) is distinct from array['https://example.invalid/public']
    then
        raise exception 'Anonymous catalog visibility is incorrect';
    end if;

    if has_table_privilege('public.owners', 'SELECT')
        or has_table_privilege('public.profiles', 'SELECT')
        or has_table_privilege('public.tenants', 'SELECT')
        or has_table_privilege('public.payments', 'SELECT')
        or has_table_privilege('public.inquiry_events', 'SELECT')
        or has_function_privilege('public.record_house_visit(uuid)', 'EXECUTE')
    then
        raise exception 'Anonymous role has private access';
    end if;
end;
$$;
reset role;

-- Owner 02 sees their own private rows. User metadata cannot grant admin access.
set local role authenticated;
select set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated","user_metadata":{"role":"admin"}}', true);

do $$
declare
    owner_one constant uuid := '20000000-0000-4000-8000-000000000001';
    owner_two constant uuid := '20000000-0000-4000-8000-000000000002';
    other_tenant constant uuid := '50000000-0000-4000-8000-000000000001';
    my_tenant constant uuid := '50000000-0000-4000-8000-000000000006';
    other_bed uuid;
begin
    if (select array_agg(id) from public.tenants) is distinct from array[my_tenant]
        or (select array_agg(tenant_id) from public.payments) is distinct from array[my_tenant]
        or exists (select 1 from public.inquiry_events)
        or exists (select 1 from public.houses where slug = 'draft-demo-house')
    then
        raise exception 'Owner 02 can see private rows or cannot see their own records';
    end if;

    update public.tenants set display_name = 'Unauthorized change' where id = other_tenant;
    if found then raise exception 'Owner 02 updated another owner''s tenant'; end if;
    delete from public.tenants where id = other_tenant;
    if found then raise exception 'Owner 02 deleted another owner''s tenant'; end if;

    update public.payments set amount_centavos = 1 where tenant_id = other_tenant;
    if found then raise exception 'Owner 02 updated another owner''s payment'; end if;
    delete from public.payments where tenant_id = other_tenant;
    if found then raise exception 'Owner 02 deleted another owner''s payment'; end if;

    select bed.id into strict other_bed
    from public.beds as bed
    where bed.room_id = '40000000-0000-4000-8000-000000000001' and bed.label = '1';

    begin
        insert into public.tenants (owner_id, bed_id, display_name)
        values (owner_one, other_bed, 'Unauthorized tenant');
        raise exception 'Owner 02 inserted another owner''s tenant';
    exception when insufficient_privilege then null;
    end;

    begin
        insert into public.payments (owner_id, tenant_id, rent_month, amount_centavos)
        values (owner_one, other_tenant, '2027-01-01', 1);
        raise exception 'Owner 02 inserted another owner''s payment';
    exception when insufficient_privilege then null;
    end;

    begin
        update public.tenants set bed_id = other_bed where id = my_tenant;
        raise exception 'Owner 02 reassigned their tenant to another owner''s bed';
    exception when foreign_key_violation then null;
    end;

    begin
        update public.payments set tenant_id = other_tenant, rent_month = '2027-01-01' where tenant_id = my_tenant;
        raise exception 'Owner 02 reassigned their payment to another owner''s tenant';
    exception when foreign_key_violation then null;
    end;

    begin
        insert into public.profiles (user_id, role)
        values ('10000000-0000-4000-8000-000000000002', 'admin');
        raise exception 'Owner 02 assigned themselves an admin role';
    exception when insufficient_privilege then null;
    end;

    begin
        update public.houses set admin_visited_at = now() where slug = 'bahay-amihan';
        raise exception 'Owner 02 wrote an admin visit directly';
    exception when insufficient_privilege then null;
    end;

    begin
        perform public.record_house_visit('30000000-0000-4000-8000-000000000002');
        raise exception 'Owner 02 recorded an admin visit';
    exception when insufficient_privilege then null;
    end;
end;
$$;

-- The rightful owner can see and manage tenants, payments, and inquiry events.
select set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}', true);

do $$
declare
    my_owner constant uuid := '20000000-0000-4000-8000-000000000001';
    my_bed uuid;
    new_tenant uuid;
begin
    if (select count(*) from public.tenants) <> 5
        or (select count(*) from public.payments) <> 5
        or (select count(*) from public.inquiry_events) <> 1
        or (select count(*) from public.houses where slug = 'draft-demo-house') <> 1
    then
        raise exception 'Owner 01 did not get the correct private or draft rows';
    end if;

    select id into strict my_bed from public.beds
    where room_id = '40000000-0000-4000-8000-000000000001' and label = '4';

    insert into public.tenants (owner_id, bed_id, display_name)
    values (my_owner, my_bed, 'Temporary demo tenant') returning id into new_tenant;
    update public.tenants set display_name = 'Updated demo tenant' where id = new_tenant;
    if not found then raise exception 'Owner 01 could not update their tenant'; end if;

    insert into public.payments (owner_id, tenant_id, rent_month, amount_centavos)
    values (my_owner, new_tenant, '2026-12-01', 250000);
    update public.payments set received_on = '2026-12-05' where tenant_id = new_tenant;
    if not found then raise exception 'Owner 01 could not update their payment'; end if;
    delete from public.payments where tenant_id = new_tenant;
    if not found then raise exception 'Owner 01 could not delete their payment'; end if;
    delete from public.tenants where id = new_tenant;
    if not found then raise exception 'Owner 01 could not delete their tenant'; end if;

    update public.houses set landmark = 'New demo landmark' where slug = 'sampaguita-house';
    if not found or exists (
        select 1 from public.houses where slug = 'sampaguita-house' and admin_visited_at is not null
    ) then
        raise exception 'Owner 01 changed listing location without clearing the visit';
    end if;
end;
$$;

-- An explicitly assigned admin can record a visit and still has no owner-only access.
select set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}', true);

do $$
begin
    perform public.record_house_visit('30000000-0000-4000-8000-000000000099');
    if not exists (
        select 1 from public.houses where slug = 'draft-demo-house' and admin_visited_at is not null
    )
        or exists (select 1 from public.tenants)
        or exists (select 1 from public.payments)
        or exists (select 1 from public.inquiry_events)
    then
        raise exception 'Admin capabilities differ from the intended review access';
    end if;
end;
$$;

rollback;
select 'PASS: Tuluyan RLS checks' as result;
