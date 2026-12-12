-- Run as database operator after migrations and synthetic seed.
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
insert into public.houses (id, owner_id, slug, name, city, barangay, landmark, school, gender_policy,
  description, region_code, province_code, city_code, barangay_code)
values ('30000000-0000-4000-8000-000000000088', '20000000-0000-4000-8000-000000000001',
  'test-smart-post', 'Sample room', 'Cabanatuan City', 'Sumacab Este', '', 'NEUST', 'any_gender',
  'Demo description', '0300000000', '0304900000', '0304903000', '0304903044');

do $$
declare
  listing uuid := '30000000-0000-4000-8000-000000000088';
  photo_path text := '20000000-0000-4000-8000-000000000001/30000000-0000-4000-8000-000000000088/10000000-0000-4000-8000-000000000008.jpg';
  gallery jsonb;
begin
  gallery := jsonb_build_array(jsonb_build_object('path',photo_path, 'alt','Sample panorama',
    'panorama', true, 'room_label', 'Room 1', 'hash', repeat('a',64)));
  begin
    perform public.publish_quick_listing(listing, 250000, 2, 1, 'Room 1', gallery);
    raise exception 'Missing file accepted';
  exception when check_violation then null;
  end;
  if exists (select 1 from public.rooms where house_id = listing) then
    raise exception 'Publish failure left partially created rooms';
  end if;

  insert into storage.objects(bucket_id, name) values ('house-photos', photo_path);
  if public.publish_quick_listing(listing, 250000, 2, 1, 'Room 1', gallery) <> 'test-smart-post'
    or public.publish_quick_listing(listing, 250000, 2, 1, 'Room 1', gallery) <> 'test-smart-post'
    then raise exception 'Publish or safe retry failed'; end if;
  if (select count(*) from public.beds b join public.rooms r on r.id = b.room_id where r.house_id = listing) <> 2
     or (select count(*) from public.photos where house_id = listing and is_panorama and sort_order = 0) <> 1
    then raise exception 'Quick post row counts or cover metadata are incorrect'; end if;
end $$;

reset role;
set local role anon;
do $$ begin
  if not public.report_listing('30000000-0000-4000-8000-000000000088','misleading')
    or not public.report_listing('30000000-0000-4000-8000-000000000088','misleading')
    or public.report_listing('30000000-0000-4000-8000-000000000088','arbitrary')
    or has_table_privilege('public.listing_reports','SELECT')
    then raise exception 'Anonymous listing reporting permissions failed'; end if;
end $$;
reset role;
set local role authenticated;
do $$ begin
  if exists (select 1 from public.listing_reports) then
    raise exception 'An owner can read public reports';
  end if;
end $$;
select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}', true);
do $$ begin
  if (select count(*) from public.listing_reports) <> 1 then raise exception 'Admin report inbox/duplicate handling failed'; end if;
end $$;
reset role;

select 'PASS: quick post atomicity, retry, panorama metadata, and report RLS' as result;
rollback;
