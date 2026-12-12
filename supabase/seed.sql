-- Local demo fixtures. Accounts have reserved .invalid emails and no passwords.
begin;

insert into auth.users (id, aud, role, email)
values
    ('10000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'demo-owner-01@example.invalid'),
    ('10000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'demo-owner-02@example.invalid'),
    ('10000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'demo-owner-03@example.invalid'),
    ('10000000-0000-4000-8000-000000000004', 'authenticated', 'authenticated', 'demo-admin@example.invalid');

insert into public.profiles (user_id, role)
values ('10000000-0000-4000-8000-000000000004', 'admin');

insert into public.owners (id, user_id, display_name)
values
    ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Demo owner 01'),
    ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'Demo owner 02'),
    ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', 'Demo owner 03');

insert into public.houses (id, owner_id, slug, name, barangay, landmark, school, gender_policy,
    description, amenities, house_rules, vacancy_confirmed_on, admin_visited_at, is_published)
values
    ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001',
     'sampaguita-house', 'Sampaguita House', 'Sumacab Este', 'Near NEUST Sumacab Campus',
     'Nueva Ecija University of Science and Technology', 'women_only',
     'A shared boarding house near the NEUST Sumacab campus, with a study desk in each room and a common kitchen.',
     array['Wi-Fi', 'Study desk', 'Shared kitchen', 'Laundry area'],
     array['Quiet hours start at 10 PM.', 'Visitors stay in the common area.', 'Keep shared spaces clean after use.'],
     '2026-12-10', '2026-12-10 10:00:00+08', true),
    ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002',
     'bahay-amihan', 'Bahay Amihan', 'Mabini Extension', 'Near Wesleyan University',
     'Wesleyan University–Philippines', 'any_gender',
     'Shared rooms with good ventilation and a common dining area near Wesleyan University.',
     array['Wi-Fi', 'Common dining area', 'Electric fan', 'Water refill station'],
     array['Quiet hours start at 9 PM.', 'Ask the house manager before inviting guests.', 'Label food kept in the common fridge.'],
     '2026-12-08', '2026-12-08 10:00:00+08', true),
    ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000003',
     'silong-bedspace', 'Silong Bedspace', 'Bitas', 'Near PHINMA Araullo University',
     'PHINMA Araullo University', 'men_only',
     'A budget bedspace near PHINMA Araullo University, with lockers and a shared wash area.',
     array['Individual locker', 'Shared wash area', 'Electric fan'],
     array['No smoking indoors.', 'Lock the gate after entering.', 'Quiet hours start at 10 PM.'],
     '2026-12-06', null, true);

insert into public.rooms (id, owner_id, house_id, label, is_published)
values
    ('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'A', true),
    ('40000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'B', true),
    ('40000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002', 'A', true),
    ('40000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000003', 'A', true);

insert into public.beds (owner_id, room_id, label, monthly_rent_centavos, is_available, is_published)
select room.owner_id, room.id, bed_number::text, demo.rent_centavos, bed_number > demo.occupied, true
from (values
    ('40000000-0000-4000-8000-000000000001'::uuid, 4, 3, 250000),
    ('40000000-0000-4000-8000-000000000002'::uuid, 4, 2, 250000),
    ('40000000-0000-4000-8000-000000000003'::uuid, 3, 1, 320000),
    ('40000000-0000-4000-8000-000000000004'::uuid, 1, 0, 200000)
) as demo(room_id, capacity, occupied, rent_centavos)
join public.rooms as room on room.id = demo.room_id
cross join lateral generate_series(1, demo.capacity) as bed_number;

-- Keep the fixture as-of dates after inserting beds.
update public.rooms as room
set vacancy_confirmed_at = house.vacancy_confirmed_on::timestamp at time zone 'Asia/Manila'
from public.houses as house
where room.house_id = house.id;

insert into public.tenants (id, owner_id, bed_id, display_name, move_in_on)
select demo.id, bed.owner_id, bed.id, demo.display_name, '2026-11-01'
from (values
    ('50000000-0000-4000-8000-000000000001'::uuid, '40000000-0000-4000-8000-000000000001'::uuid, '1', 'Demo tenant 01'),
    ('50000000-0000-4000-8000-000000000002'::uuid, '40000000-0000-4000-8000-000000000001'::uuid, '2', 'Demo tenant 02'),
    ('50000000-0000-4000-8000-000000000003'::uuid, '40000000-0000-4000-8000-000000000001'::uuid, '3', 'Demo tenant 03'),
    ('50000000-0000-4000-8000-000000000004'::uuid, '40000000-0000-4000-8000-000000000002'::uuid, '1', 'Demo tenant 04'),
    ('50000000-0000-4000-8000-000000000005'::uuid, '40000000-0000-4000-8000-000000000002'::uuid, '2', 'Demo tenant 05'),
    ('50000000-0000-4000-8000-000000000006'::uuid, '40000000-0000-4000-8000-000000000003'::uuid, '1', 'Demo tenant 06')
) as demo(id, room_id, bed_label, display_name)
join public.beds as bed on bed.room_id = demo.room_id and bed.label = demo.bed_label;

insert into public.payments (owner_id, tenant_id, rent_month, amount_centavos, received_on)
select tenant.owner_id, tenant.id, '2026-12-01', bed.monthly_rent_centavos,
    case when tenant.display_name in ('Demo tenant 03', 'Demo tenant 05') then null else date '2026-12-05' end
from public.tenants as tenant
join public.beds as bed on bed.id = tenant.bed_id
where tenant.id between '50000000-0000-4000-8000-000000000001' and '50000000-0000-4000-8000-000000000006';

insert into public.inquiry_events (owner_id, house_id, event_type, occurred_at)
values ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001',
    'inquiry_received', '2026-12-10 14:00:00+08');

commit;
