-- Run as the database operator against a freshly reset local Supabase database.
begin;

update public.houses set is_published = false where slug = 'bahay-amihan';
set local role anon;
select public.record_listing_view('30000000-0000-4000-8000-000000000001');
select public.record_listing_view('30000000-0000-4000-8000-000000000002');

do $$
begin
    if has_function_privilege('public.adjust_room_vacancy(uuid,boolean)', 'EXECUTE')
        or has_function_privilege('public.mark_rent_paid(uuid,date,date,text,text)', 'EXECUTE')
        or has_table_privilege('public.inquiry_events', 'SELECT') then
        raise exception 'Anonymous role can access owner records';
    end if;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}', true);

do $$
declare
    room constant uuid := '40000000-0000-4000-8000-000000000001';
    owner_one constant uuid := '20000000-0000-4000-8000-000000000001';
    other_tenant constant uuid := '50000000-0000-4000-8000-000000000006';
    today date := timezone('Asia/Manila', now())::date;
    rent_month_start date := date_trunc('month', today)::date;
    bed uuid;
    tenant uuid;
begin
    if (select count(*) from public.inquiry_events where event_type = 'listing_view') <> 1 then
        raise exception 'Published listing view was not recorded';
    end if;

    update public.rooms set vacancy_confirmed_at = '2026-01-01' where id = room;
    select id into strict bed from public.beds where room_id = room and label = '4';
    perform public.adjust_room_vacancy(room, false);
    if (select is_available from public.beds where id = bed)
        or not (select vacancy_confirmed_at > '2026-01-01' from public.rooms where id = room) then
        raise exception 'Minus did not change the open bed and reconfirm';
    end if;

    perform public.adjust_room_vacancy(room, true);
    if not (select is_available from public.beds where id = bed)
        or (select count(*) from public.beds where room_id = room and is_available) <> 1 then
        raise exception 'Plus exposed the wrong beds';
    end if;

    insert into public.tenants (owner_id, bed_id, display_name, monthly_rent_centavos, move_in_on, due_day)
    values (owner_one, bed, 'Demo tracker tenant', 250099, today, 31) returning id into tenant;
    if (select is_available from public.beds where id = bed) then
        raise exception 'Assignment left the bed available';
    end if;
    begin
        insert into public.tenants (owner_id, bed_id, display_name) values (owner_one, bed, 'Demo conflict');
        raise exception 'Duplicate active assignment';
    exception when unique_violation then null;
    end;
    begin
        update public.beds set is_available = true where id = bed;
        raise exception 'An occupied bed was made available';
    exception when check_violation then null;
    end;
    begin
        perform public.adjust_room_vacancy('40000000-0000-4000-8000-000000000003', false);
        raise exception 'Owner changed a different owner''s vacancy';
    exception when no_data_found then null;
    end;
    begin
        perform public.mark_rent_paid(other_tenant, rent_month_start, today, 'cash', 'Demo');
        raise exception 'Owner recorded payment for someone else''s tenant';
    exception when no_data_found then null;
    end;

    insert into public.payments (tenant_id, owner_id, rent_month, amount_centavos, received_on, method)
    values (tenant, owner_one, rent_month_start, 200000, today, 'cash');
    perform public.mark_rent_paid(tenant, rent_month_start, today, 'gcash', 'Fictional reference');
    perform public.mark_rent_paid(tenant, rent_month_start, today, 'gcash', 'Fictional reference');
    if (select count(*) from public.payments where tenant_id = tenant) <> 2
        or (select amount_centavos from public.payments where tenant_id = tenant and method = 'gcash') is distinct from 50099 then
        raise exception 'Mark paid failed to record only the outstanding amount';
    end if;

    update public.tenants set move_out_on = today where id = tenant;
    if not (select is_available from public.beds where id = bed) then
        raise exception 'Move-out did not release the bed';
    end if;
    begin
        delete from public.tenants where id = tenant;
        raise exception 'Deletion removed a tenant with payment history';
    exception when foreign_key_violation or restrict_violation then null;
    end;
end;
$$;

reset role;
do $$
begin
    if (select count(*) from public.inquiry_events where event_type = 'listing_view') <> 1 then
        raise exception 'A draft listing view was recorded';
    end if;
end;
$$;

rollback;
select 'PASS: Tuluyan rent tracker checks' as result;
