begin;

alter table public.houses
    add column region_code text check (region_code ~ '^[0-9]{10}$'),
    add column province_code text check (province_code ~ '^[0-9]{10}$'),
    add column city_code text check (city_code ~ '^[0-9]{10}$'),
    add column barangay_code text check (barangay_code ~ '^[0-9]{10}$'),
    add column area_lat numeric check (area_lat between 4 and 22 and mod(area_lat, 0.02) = 0),
    add column area_lng numeric check (area_lng between 116 and 128 and mod(area_lng, 0.02) = 0),
    add column inclusions text[] not null default '{}',
    add check ((area_lat is null) = (area_lng is null));

-- Preserve the legacy location text and the verified status of existing homes.
update public.houses set region_code = '0300000000', province_code = '0304900000',
    city_code = '0304903000'
where lower(btrim(city)) in ('cabanatuan', 'cabanatuan city', 'city of cabanatuan');


update public.houses as house set barangay_code = known.code
from (values
    ('aduas centro', '0304903002'),
    ('aduas norte', '0304903090'),
    ('aduas sur', '0304903091'),
    ('bagong buhay', '0304903005'),
    ('bagong sikat', '0304903003'),
    ('bakero', '0304903006'),
    ('bakod bayan', '0304903007'),
    ('balite', '0304903008'),
    ('bangad', '0304903009'),
    ('bantug bulalo', '0304903010'),
    ('bantug norte', '0304903011'),
    ('barlis', '0304903012'),
    ('barrera district', '0304903013'),
    ('bernardo district', '0304903015'),
    ('bitas', '0304903016'),
    ('bonifacio district', '0304903017'),
    ('buliran', '0304903018'),
    ('caalibangbangan', '0304903019'),
    ('cabu', '0304903020'),
    ('calawagan', '0304903040'),
    ('campo tinio', '0304903022'),
    ('caridad', '0304903096'),
    ('caudillo', '0304903026'),
    ('cinco-cinco', '0304903024'),
    ('city supermarket', '0304903025'),
    ('communal', '0304903027'),
    ('cruz roja', '0304903028'),
    ('daang sarile', '0304903029'),
    ('dalampang', '0304903030'),
    ('dicarma', '0304903031'),
    ('dimasalang', '0304903032'),
    ('dionisio s. garcia', '0304903033'),
    ('fatima', '0304903035'),
    ('general luna', '0304903036'),
    ('hermogenes c. concepcion, sr.', '0304903092'),
    ('ibabao bana', '0304903037'),
    ('imelda district', '0304903038'),
    ('isla', '0304903039'),
    ('kalikid norte', '0304903041'),
    ('kalikid sur', '0304903042'),
    ('kapitan pepe', '0304903023'),
    ('lagare', '0304903043'),
    ('lourdes', '0304903051'),
    ('m. s. garcia', '0304903044'),
    ('mabini extension', '0304903046'),
    ('mabini homesite', '0304903047'),
    ('macatbong', '0304903048'),
    ('magsaysay district', '0304903049'),
    ('magsaysay south', '0304903097'),
    ('maria theresa', '0304903098'),
    ('matadero', '0304903050'),
    ('mayapyap norte', '0304903052'),
    ('mayapyap sur', '0304903053'),
    ('melojavilla', '0304903054'),
    ('nabao', '0304903087'),
    ('obrero', '0304903055'),
    ('padre burgos', '0304903088'),
    ('padre crisostomo', '0304903056'),
    ('pagas', '0304903057'),
    ('palagay', '0304903058'),
    ('pamaldan', '0304903059'),
    ('pangatian', '0304903060'),
    ('patalac', '0304903061'),
    ('polilio', '0304903063'),
    ('pula', '0304903064'),
    ('quezon district', '0304903065'),
    ('rizdelis', '0304903066'),
    ('samon', '0304903067'),
    ('san isidro', '0304903068'),
    ('san josef norte', '0304903071'),
    ('san josef sur', '0304903072'),
    ('san juan pob.', '0304903073'),
    ('san roque norte', '0304903074'),
    ('san roque sur', '0304903075'),
    ('sanbermicristi', '0304903076'),
    ('sangitan', '0304903077'),
    ('sangitan east', '0304903099'),
    ('santa arcadia', '0304903078'),
    ('santo niño', '0304903100'),
    ('sapang', '0304903093'),
    ('sumacab este', '0304903094'),
    ('sumacab norte', '0304903079'),
    ('sumacab south', '0304903095'),
    ('talipapa', '0304903089'),
    ('valdefuente', '0304903082'),
    ('valle cruz', '0304903083'),
    ('vijandre district', '0304903084'),
    ('villa ofelia-caridad', '0304903085'),
    ('zulueta district', '0304903086')
) as known(name, code)
where house.city_code = '0304903000'
  and lower(regexp_replace(btrim(house.barangay), '^(brgy\.?|barangay)\s+', '', 'i')) = known.name;

grant insert (region_code, province_code, city_code, barangay_code, area_lat, area_lng, inclusions),
    update (region_code, province_code, city_code, barangay_code, area_lat, area_lng, inclusions)
    on public.houses to authenticated;

alter table public.photos
    add column is_panorama boolean not null default false,
    add column room_label text not null default '' check (length(room_label) <= 100),
    add column content_hash text check (content_hash ~ '^[0-9a-f]{64}$');

-- A house draft authorizes the usual private Storage uploads. Only publish once
-- the room, beds, and every declared photo can be committed together.
create function public.publish_quick_listing(
    listing_id uuid, rent_centavos integer, bed_count integer,
    available_count integer, room_name text, gallery jsonb
) returns text
language plpgsql security invoker set search_path = ''
as $$
declare
    listing public.houses%rowtype;
    new_room_id uuid;
    photo record;
    ordinal integer := 0;
begin
    select * into strict listing from public.houses
    where id = listing_id and owner_id = private.current_owner_id() for update;

    if listing.admin_hidden then
        raise insufficient_privilege;
    end if;
    if listing.is_published then return listing.slug; end if;
    if rent_centavos is null or rent_centavos < 0
        or bed_count is null or bed_count not between 1 and 50
        or available_count is null or available_count not between 0 and bed_count
        or room_name is null or length(btrim(room_name)) not between 1 and 100
        or jsonb_typeof(gallery) is distinct from 'array'
        or jsonb_array_length(gallery) > 8 then
        raise check_violation;
    end if;
    if exists (select 1 from public.rooms where house_id = listing_id) then
        raise check_violation;
    end if;

    insert into public.rooms (house_id, owner_id, label, is_published)
    values (listing_id, listing.owner_id, room_name, true) returning id into new_room_id;
    insert into public.beds (room_id, owner_id, label, monthly_rent_centavos, is_available, is_published)
    select new_room_id, listing.owner_id, 'Bed ' || n, rent_centavos, n <= available_count, true
    from generate_series(1, bed_count) as n;

    for photo in select * from jsonb_to_recordset(gallery)
        as p(path text, alt text, room_label text, panorama boolean, hash text)
    loop
        if photo.path is null or photo.path not like (listing.owner_id || '/' || listing_id || '/%')
            or not exists (
                select 1 from storage.objects where bucket_id = 'house-photos' and name = photo.path
            )
            or photo.alt is null or length(btrim(photo.alt)) not between 1 and 160 then
            raise check_violation;
        end if;
        insert into public.photos (owner_id, house_id, storage_path, alt_text, is_published,
            sort_order, is_panorama, room_label, content_hash)
        values (listing.owner_id, listing_id, photo.path, photo.alt, true, ordinal,
            coalesce(photo.panorama, false), coalesce(photo.room_label, ''), photo.hash);
        ordinal := ordinal + 1;
    end loop;

    update public.houses set is_published = true where id = listing_id;
    return listing.slug;
end;
$$;
revoke all on function public.publish_quick_listing(uuid, integer, integer, integer, text, jsonb)
    from public, anon, authenticated;
grant execute on function public.publish_quick_listing(uuid, integer, integer, integer, text, jsonb)
    to authenticated;

create table public.listing_reports (
    id uuid primary key default gen_random_uuid(),
    house_id uuid not null references public.houses(id) on delete cascade,
    reason text not null check (reason in ('misleading', 'unsafe', 'unavailable', 'other')),
    created_at timestamptz not null default now()
);
alter table public.listing_reports enable row level security;
revoke all on public.listing_reports from public, anon, authenticated;
grant select on public.listing_reports to authenticated;
create policy listing_reports_admin_read on public.listing_reports for select to authenticated
    using ((select private.is_admin()));
create unique index listing_reports_hour_idx on public.listing_reports
    (house_id, reason, date_trunc('hour', timezone('UTC', created_at)));

-- No user-supplied free text or personal information is collected.
create function public.report_listing(listing_id uuid, report_reason text)
returns boolean
language sql security definer set search_path = ''
as $$
    with submitted as (
        insert into public.listing_reports (house_id, reason)
        select listing_id, report_reason
        where report_reason in ('misleading', 'unsafe', 'unavailable', 'other')
          and private.is_published_house(listing_id)
        on conflict do nothing returning id
    )
    select exists (select 1 from submitted)
        or (report_reason in ('misleading', 'unsafe', 'unavailable', 'other')
            and private.is_published_house(listing_id));
$$;
revoke all on function public.report_listing(uuid, text) from public, anon, authenticated;
grant execute on function public.report_listing(uuid, text) to anon, authenticated;

commit;
