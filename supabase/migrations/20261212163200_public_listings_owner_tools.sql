begin;

alter table public.houses
    add column messenger_handle text check (messenger_handle ~ '^[A-Za-z0-9.]{1,100}$'),
    add column public_phone text check (public_phone ~ '^\+[1-9][0-9]{7,14}$');
grant insert (messenger_handle, public_phone), update (messenger_handle, public_phone)
    on public.houses to authenticated;

alter table public.rooms
    add column is_open boolean not null default true,
    add column vacancy_confirmed_at timestamptz;
update public.rooms as room
set vacancy_confirmed_at = house.vacancy_confirmed_on::timestamp at time zone 'Asia/Manila'
from public.houses as house
where room.house_id = house.id and house.vacancy_confirmed_on is not null;

create function public.confirm_room_vacancy(room_id uuid, available boolean)
returns void
language plpgsql security invoker set search_path = ''
as $$
begin
    update public.rooms
    set is_open = available, vacancy_confirmed_at = statement_timestamp()
    where id = room_id and owner_id = (select private.current_owner_id());
    if not found then
        raise no_data_found using message = 'Room not found';
    end if;
end;
$$;

revoke execute on function public.confirm_room_vacancy(uuid, boolean) from public, anon, authenticated;
grant execute on function public.confirm_room_vacancy(uuid, boolean) to authenticated;

-- Changes to a bed's vacancy or publication also reconfirm its room.
create function private.confirm_bed_change()
returns trigger
language plpgsql set search_path = ''
as $$
begin
    if tg_op <> 'INSERT' then
        update public.rooms set vacancy_confirmed_at = statement_timestamp()
        where id = old.room_id and owner_id = old.owner_id;
    end if;
    if tg_op <> 'DELETE' then
        if tg_op = 'INSERT' or (new.room_id, new.owner_id) is distinct from (old.room_id, old.owner_id) then
            update public.rooms set vacancy_confirmed_at = statement_timestamp()
            where id = new.room_id and owner_id = new.owner_id;
        end if;
    end if;
    return null;
end;
$$;

revoke execute on function private.confirm_bed_change() from public, anon, authenticated;
create trigger confirm_after_bed_insert_delete
after insert or delete on public.beds for each row execute function private.confirm_bed_change();
create trigger confirm_after_bed_update
after update on public.beds for each row
when ((old.room_id, old.owner_id, old.is_available, old.is_published)
    is distinct from (new.room_id, new.owner_id, new.is_available, new.is_published))
execute function private.confirm_bed_change();

alter table public.inquiry_events drop constraint inquiry_events_event_type_check,
    add constraint inquiry_events_event_type_check check (event_type in (
        'inquiry_received', 'inquiry_answered', 'contact_messenger', 'contact_call', 'contact_sms'
    ));

-- Public callers can only record a tap on a published contact option.
create function public.record_contact_tap(listing_id uuid, channel text)
returns void
language sql security definer set search_path = ''
as $$
    insert into public.inquiry_events (owner_id, house_id, event_type)
    select house.owner_id, house.id, 'contact_' || channel
    from public.houses as house
    where house.id = listing_id and house.is_published
      and ((channel = 'messenger' and house.messenger_handle is not null)
        or (channel in ('call', 'sms') and house.public_phone is not null));
$$;

revoke execute on function public.record_contact_tap(uuid, text) from public, anon, authenticated;
grant execute on function public.record_contact_tap(uuid, text) to anon, authenticated;

alter table public.photos alter column url drop not null, add column storage_path text;
alter table public.photos add constraint photo_has_one_source check (
    (url is not null and storage_path is null) or (
        url is null and storage_path is not null
        and storage_path ~ ('^' || owner_id::text || '/' || house_id::text || '/[0-9a-f-]+\.jpg$')
    )
);
create unique index photos_storage_path_idx on public.photos (storage_path) where storage_path is not null;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('house-photos', 'house-photos', false, 2097152, array['image/jpeg']);

create policy house_photos_owner_upload on storage.objects for insert to authenticated
with check (
    bucket_id = 'house-photos'
    and (storage.foldername(name))[1] = (select private.current_owner_id())::text
    and exists (select 1 from public.houses where houses.id::text = (storage.foldername(objects.name))[2]
        and houses.owner_id = (select private.current_owner_id()))
    and name ~ '^[0-9a-f-]+/[0-9a-f-]+/[0-9a-f-]+\.jpg$'
);
create policy house_photos_owner_read on storage.objects for select to authenticated
using (bucket_id = 'house-photos' and (storage.foldername(name))[1] = (select private.current_owner_id())::text);
create policy house_photos_owner_delete on storage.objects for delete to authenticated
using (bucket_id = 'house-photos' and (storage.foldername(name))[1] = (select private.current_owner_id())::text);
create policy house_photos_published_read on storage.objects for select to anon, authenticated
using (bucket_id = 'house-photos' and exists (
    select 1 from public.photos where photos.storage_path = objects.name
        and photos.is_published and private.is_published_house(photos.house_id)
));

commit;
