-- Run as the database operator against a freshly reset local Supabase database.
begin;

update public.houses set messenger_handle = 'demo.fixture', public_phone = '+12025550101'
where slug in ('sampaguita-house', 'bahay-amihan');
update public.houses set is_published = false where slug = 'bahay-amihan';

set local role anon;
select public.record_contact_tap('30000000-0000-4000-8000-000000000001', 'messenger');
select public.record_contact_tap('30000000-0000-4000-8000-000000000001', 'sms');
select public.record_contact_tap('30000000-0000-4000-8000-000000000001', 'call');
select public.record_contact_tap('30000000-0000-4000-8000-000000000001', 'inquiry_received');
select public.record_contact_tap('30000000-0000-4000-8000-000000000002', 'messenger');
select public.record_contact_tap('30000000-0000-4000-8000-000000000003', 'call');
do $$
begin
    if has_function_privilege('public.confirm_room_vacancy(uuid,boolean)', 'EXECUTE')
        or has_table_privilege('public.inquiry_events', 'INSERT')
        or has_table_privilege('public.inquiry_events', 'SELECT')
    then
        raise exception 'Anonymous callers acquired private write or read access';
    end if;
end;
$$;
reset role;

do $$
begin
    if (select array_agg(event_type order by event_type) from public.inquiry_events
        where event_type like 'contact_%') is distinct from array['contact_call', 'contact_messenger', 'contact_sms']
        or exists (
            select 1 from public.inquiry_events where event_type like 'contact_%'
            and (house_id, owner_id) is distinct from
                ('30000000-0000-4000-8000-000000000001'::uuid, '20000000-0000-4000-8000-000000000001'::uuid)
        )
    then
        raise exception 'Contact taps were not scoped to available published contacts';
    end if;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}', true);

do $$
declare
    owner_one constant uuid := '20000000-0000-4000-8000-000000000001';
    house_one constant uuid := '30000000-0000-4000-8000-000000000001';
    fixture_path constant text := owner_one || '/' || house_one || '/00000000-0000-4000-8000-000000000001.jpg';
    fixture_room uuid;
    fixture_bed uuid;
begin
    insert into public.rooms (owner_id, house_id, label, is_published)
        values (owner_one, house_one, 'Test room', true) returning id into fixture_room;

    perform public.confirm_room_vacancy(fixture_room, false);
    if (select is_open or vacancy_confirmed_at is null from public.rooms where id = fixture_room) then
        raise exception 'Closing room failed to set confirmation timestamp';
    end if;

    update public.rooms set vacancy_confirmed_at = '2026-01-01' where id = fixture_room;
    insert into public.beds (owner_id, room_id, label, monthly_rent_centavos, is_available, is_published)
        values (owner_one, fixture_room, 'Test bed', 205000, true, true) returning id into fixture_bed;
    perform public.confirm_room_vacancy(fixture_room, true);
    if not (select is_open and vacancy_confirmed_at > '2026-01-01' from public.rooms where id = fixture_room)
        or not (select is_available from public.beds where id = fixture_bed) then
        raise exception 'Reopening changed the bed flag or failed to reconfirm';
    end if;

    update public.rooms set vacancy_confirmed_at = '2026-01-01' where id = fixture_room;
    update public.beds set is_available = false where id = fixture_bed;
    if not (select vacancy_confirmed_at > '2026-01-01' from public.rooms where id = fixture_room) then
        raise exception 'Bed availability did not reconfirm the room';
    end if;
    delete from public.rooms where id = fixture_room;
    if exists (select 1 from public.beds where id = fixture_bed) then
        raise exception 'Bed did not cascade on room deletion';
    end if;

    begin
        perform public.confirm_room_vacancy('40000000-0000-4000-8000-000000000004', false);
        raise exception 'Owner changed someone else''s room';
    exception when no_data_found then null;
    end;

    insert into storage.objects (bucket_id, name) values ('house-photos', fixture_path);
    insert into public.photos (owner_id, house_id, storage_path, alt_text)
        values (owner_one, house_one, fixture_path, 'Fictional upload');
    begin
        insert into storage.objects (bucket_id, name)
        values ('house-photos', owner_one || '/30000000-0000-4000-8000-000000000003/00000000-0000-4000-8000-000000000002.jpg');
        raise exception 'Owner uploaded into another house';
    exception when insufficient_privilege then null;
    end;
end;
$$;

reset role;
set local role anon;
do $$
begin
    if exists (select 1 from storage.objects where bucket_id = 'house-photos') then
        raise exception 'Draft photos are visible to anonymous viewers';
    end if;
end;
$$;

reset role;
update public.photos set is_published = true where alt_text = 'Fictional upload';
set local role anon;
do $$
begin
    if (select count(*) from storage.objects where bucket_id = 'house-photos') <> 1 then
        raise exception 'Published photo is not visible to anonymous viewers';
    end if;
end;
$$;

rollback;
select 'PASS: Tuluyan public and owner checks' as result;
