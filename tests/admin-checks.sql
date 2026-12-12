-- Run against the local synthetic seed after all migrations.
begin;

insert into storage.objects (bucket_id, name)
values ('house-photos', '20000000-0000-4000-8000-000000000001/30000000-0000-4000-8000-000000000001/60000000-0000-4000-8000-000000000001.jpg');
insert into public.photos (owner_id, house_id, storage_path, alt_text, is_published)
values ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001',
  '20000000-0000-4000-8000-000000000001/30000000-0000-4000-8000-000000000001/60000000-0000-4000-8000-000000000001.jpg',
  'Synthetic moderation photo', true);

-- A tenant and its payment rows must stay out of the admin workspace.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}', true);

do $$
begin
    if (select count(*) from public.owners) <> 3 or exists (select 1 from public.tenants)
       or exists (select 1 from public.payments) then
        raise exception 'Admin personal-data access is incorrect';
    end if;
end;
$$;

insert into public.owner_plans (owner_id, plan, paid_until, received_on, received_via)
values ('20000000-0000-4000-8000-000000000001', 'monthly', '2027-01-01', '2026-12-01', 'gcash')
on conflict (owner_id) do update set received_via = excluded.received_via;

select public.moderate_house('30000000-0000-4000-8000-000000000001', false);
select public.record_house_visit('30000000-0000-4000-8000-000000000001');
update public.houses set name = 'Renamed synthetic listing', public_phone = '+12025550101'
where id = '30000000-0000-4000-8000-000000000001';

do $$
begin
    if not exists (
        select 1 from public.houses where slug = 'sampaguita-house'
        and name = 'Renamed synthetic listing' and admin_visited_at is null and admin_hidden
    ) or not exists (select 1 from public.owner_plans where received_via = 'gcash') then
        raise exception 'Admin concierge edit, visit invalidation, or plan save failed';
    end if;
end;
$$;

-- An owner publication edit cannot remove the admin hold.
select set_config('request.jwt.claims',
  '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","user_metadata":{"role":"admin"}}', true);
update public.houses set is_published = true
where id = '30000000-0000-4000-8000-000000000001';

do $$
begin
    if exists (select 1 from public.owner_plans) then
        raise exception 'An owner can see plan records';
    end if;
    begin
        perform public.moderate_house('30000000-0000-4000-8000-000000000001', true);
        raise exception 'An owner could moderate';
    exception when insufficient_privilege then null;
    end;
    begin
        perform public.admin_inquiry_stats();
        raise exception 'An owner could read global inquiry stats';
    exception when insufficient_privilege then null;
    end;
    begin
        update public.houses set admin_hidden = false where slug = 'sampaguita-house';
        raise exception 'An owner could clear the moderation hold';
    exception when insufficient_privilege then null;
    end;
    begin
        insert into public.owner_plans (owner_id, plan)
        values ('20000000-0000-4000-8000-000000000002', 'monthly');
        raise exception 'An owner could write plan records';
    exception when insufficient_privilege then null;
    end;
end;
$$;

reset role;
set local role anon;
do $$
begin
    if exists (select 1 from public.houses where slug = 'sampaguita-house')
       or exists (select 1 from public.rooms where house_id = '30000000-0000-4000-8000-000000000001')
       or exists (select 1 from public.beds where room_id = '40000000-0000-4000-8000-000000000001')
       or exists (select 1 from public.photos where alt_text = 'Synthetic moderation photo')
       or exists (select 1 from storage.objects where bucket_id = 'house-photos')
       or has_function_privilege('public.moderate_house(uuid, boolean)', 'EXECUTE') then
        raise exception 'Anonymous visibility or moderation access is incorrect';
    end if;
end;
$$;
select public.record_listing_view('30000000-0000-4000-8000-000000000001');
select public.record_contact_tap('30000000-0000-4000-8000-000000000001', 'sms');

reset role;
do $$
begin
    if exists (
        select 1 from public.inquiry_events
        where house_id = '30000000-0000-4000-8000-000000000001'
        and event_type in ('listing_view', 'contact_sms')
    ) then
        raise exception 'A hidden house accepted a view or tap';
    end if;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}', true);
select public.moderate_house('30000000-0000-4000-8000-000000000001', true);

reset role;
set local role anon;
select public.record_listing_view('30000000-0000-4000-8000-000000000001');
select public.record_contact_tap('30000000-0000-4000-8000-000000000001', 'sms');
do $$
begin
    if not exists (select 1 from public.houses where slug = 'sampaguita-house')
       or not exists (select 1 from storage.objects where bucket_id = 'house-photos') then
        raise exception 'Republished house is not public';
    end if;
end;
$$;

reset role;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}', true);
do $$
begin
    if (select total from public.admin_inquiry_stats() where event_type = 'listing_view') is distinct from 1::bigint
       or (select total from public.admin_inquiry_stats() where event_type = 'contact_sms') is distinct from 1::bigint then
        raise exception 'Inquiry stats did not count the published listing activity';
    end if;
end;
$$;

rollback;
select 'PASS: admin role, plans, concierge edit, moderation visibility, and inquiry totals' as result;
