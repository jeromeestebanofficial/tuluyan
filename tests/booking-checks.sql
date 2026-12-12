-- Run as database operator after the migrations against synthetic seed data.
begin;
insert into auth.users(id, aud, role, email) values
 ('10000000-0000-4000-8000-000000000011', 'authenticated', 'authenticated', 'demo-renter-a@example.invalid'),
 ('10000000-0000-4000-8000-000000000012', 'authenticated', 'authenticated', 'demo-renter-b@example.invalid');
insert into public.booking_house_contacts(house_id, owner_id, phone, directions) values
 ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001', null, 'Sample private directions');
create temp table booking_fixture as
select house.id house_id, room.id room_id,
    (select id from public.beds where room_id = room.id and is_available and is_published order by id limit 1) bed_id,
    timezone('Asia/Manila', now())::date + 3 as checkin
from public.houses house join public.rooms room on room.house_id = house.id
where house.slug = 'sampaguita-house' and room.is_published and room.is_open
and exists (select 1 from public.beds b where b.room_id = room.id and b.is_published and b.is_available)
limit 1;
grant select on booking_fixture to authenticated, anon;

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000011', true);
select set_config('fixture.one', public.request_booking(room_id, bed_id, checkin, 1, 1, 'Sample renter A',
  '+639000000001', 'Sample request A')::text, true) from booking_fixture;
do $$ begin
    if (select count(*) from public.bookings) <> 1 or exists (select 1 from public.booking_house_contacts)
       or exists (select 1 from public.booking_notifications) then raise exception 'Pending request isolation failed'; end if;
end $$;

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000012', true);
select set_config('fixture.two', public.request_booking(room_id, bed_id, checkin + 1, 1, 1, 'Sample renter B',
  '+639000000002', 'Sample request B')::text, true) from booking_fixture;
do $$ begin
    if (select count(*) from public.bookings) <> 1 then raise exception 'Renter can see another request'; end if;
    begin
        perform public.change_booking(current_setting('fixture.one')::uuid, 'cancel');
        raise exception 'Renter cancelled another request';
    exception when insufficient_privilege then null;
    end;
end $$;

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
do $$ begin
    if exists (select 1 from public.bookings) or exists (select 1 from public.booking_beds)
       or exists (select 1 from public.booking_notifications) then raise exception 'Unrelated owner can see bookings'; end if;
end $$;

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
do $$ begin
    if (select count(*) from public.bookings) <> 2 or (select count(*) from public.booking_notifications) <> 2
        then raise exception 'Owner inbox missing requests'; end if;
    if public.change_booking(current_setting('fixture.one')::uuid, 'approve') <> 'approved' then raise exception 'Approval failed'; end if;
    if public.change_booking(current_setting('fixture.two')::uuid, 'approve') <> 'unavailable' then raise exception 'Overlapping approval succeeded'; end if;
    if not exists (select 1 from public.booking_beds where booking_id = current_setting('fixture.one')::uuid)
       or not exists (select 1 from public.public_reserved_beds(array[(select house_id from booking_fixture)])
                       where bed_id = (select bed_id from booking_fixture))
        then raise exception 'Approval did not hold the bed'; end if;
end $$;

reset role;
do $$ begin
    begin
        insert into public.booking_beds(booking_id, bed_id, stay)
        select current_setting('fixture.two')::uuid, bed_id, daterange(checkin + 1, checkin + 10, '[)') from booking_fixture;
        raise exception 'Exclusion constraint accepted an overlap';
    exception when exclusion_violation then null;
    end;
end $$;

set local role anon;
do $$ begin
    if has_table_privilege('public.bookings','SELECT') or has_table_privilege('public.booking_house_contacts','SELECT')
        or has_function_privilege('public.change_booking(uuid,text,text)','EXECUTE') then
        raise exception 'Anonymous role can access booking records';
    end if;
    if not exists (select 1 from booking_fixture f
        cross join lateral public.listing_booking_calendar(f.house_id, f.checkin, f.checkin + 20) c
        where c.bed_id = f.bed_id and c.state = 'reserved') then raise exception 'Anonymous reservation calendar missing dates'; end if;
end $$;

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000011', true);
do $$ begin
    if (select count(*) from public.booking_house_contacts) <> 1
       or not exists (select 1 from public.booking_notifications where kind = 'approved') then
       raise exception 'Approved tenant did not receive access/notification';
    end if;
    if public.change_booking(current_setting('fixture.one')::uuid, 'cancel') <> 'cancelled'
        then raise exception 'Cancellation failed'; end if;
    if exists (select 1 from public.booking_house_contacts) or exists (select 1 from public.booking_beds)
       or exists (select 1 from public.public_reserved_beds(array[(select house_id from booking_fixture)]))
        then raise exception 'Cancellation failed to release the hold and contact access'; end if;
end $$;

reset role;
update public.bookings set expires_at = now() - interval '1 second' where id = current_setting('fixture.two')::uuid;
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
do $$ begin
    if public.change_booking(current_setting('fixture.two')::uuid, 'approve') <> 'expired'
        then raise exception 'Expired booking could be approved'; end if;
    if not exists (select 1 from public.bookings where id = current_setting('fixture.two')::uuid and status = 'declined' and expired)
        then raise exception 'Expired booking status was not saved'; end if;
end $$;

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);
do $$ begin
    if (select count(*) from public.bookings) <> 2 then raise exception 'Admin cannot review bookings'; end if;
    if exists (select 1 from public.booking_notifications) then raise exception 'Admin can read personal notifications'; end if;
end $$;

reset role;
select 'PASS: overlap, approval holds, calendar, cancellation, RLS, contact gating and expiry' as result;
rollback;
