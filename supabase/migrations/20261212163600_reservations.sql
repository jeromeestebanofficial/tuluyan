begin;
create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions, pg_catalog;

create table public.bookings (
    id uuid primary key default gen_random_uuid(),
    requester_id uuid not null references auth.users(id) on delete cascade,
    owner_id uuid references public.owners(id) on delete set null,
    house_id uuid references public.houses(id) on delete set null,
    room_id uuid references public.rooms(id) on delete set null,
    requested_bed_id uuid references public.beds(id) on delete set null,
    house_name text not null,
    room_name text not null,
    bed_name text,
    applicant_name text not null check (length(applicant_name) between 1 and 100),
    phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
    applicant_message text not null check (length(applicant_message) <= 1000),
    occupants integer not null check (occupants between 1 and 50),
    duration_months integer not null check (duration_months between 1 and 12),
    move_in date not null,
    ends_on date not null check (ends_on > move_in),
    status text not null default 'pending'
        check (status in ('pending','approved','declined','cancelled','completed')),
    expired boolean not null default false,
    flagged boolean not null default false,
    created_at timestamptz not null default now(),
    expires_at timestamptz not null default (now() + interval '48 hours')
);
create index bookings_requester_idx on public.bookings(requester_id, created_at desc);
create index bookings_owner_idx on public.bookings(owner_id, created_at desc);
create index bookings_expiry_idx on public.bookings(expires_at) where status = 'pending';

create table public.booking_beds (
    booking_id uuid not null references public.bookings(id) on delete cascade,
    bed_id uuid not null references public.beds(id) on delete cascade,
    stay daterange not null check (not isempty(stay)),
    primary key (booking_id, bed_id),
    exclude using gist (bed_id with =, stay with &&)
);

create table public.booking_house_contacts (
    house_id uuid primary key references public.houses(id) on delete cascade,
    owner_id uuid not null,
    phone text check (phone ~ '^\+[1-9][0-9]{7,14}$'),
    directions text not null default '' check (length(directions) <= 500),
    foreign key (house_id, owner_id) references public.houses(id, owner_id) on delete cascade
);

create table public.booking_messages (
    id uuid primary key default gen_random_uuid(),
    booking_id uuid not null references public.bookings(id) on delete cascade,
    sender_id uuid references auth.users(id) on delete set null,
    from_owner boolean not null,
    body text not null check (length(body) between 1 and 1000),
    created_at timestamptz not null default now()
);
create index booking_messages_booking_idx on public.booking_messages(booking_id, created_at);

create table public.booking_notifications (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    booking_id uuid not null references public.bookings(id) on delete cascade,
    kind text not null check (kind in ('requested','approved','declined','cancelled','completed','expired','message')),
    created_at timestamptz not null default now(),
    read_at timestamptz
);
create index booking_notifications_user_idx on public.booking_notifications(user_id, created_at desc);

alter table public.bookings enable row level security;
alter table public.booking_beds enable row level security;
alter table public.booking_house_contacts enable row level security;
alter table public.booking_messages enable row level security;
alter table public.booking_notifications enable row level security;
revoke all on public.bookings, public.booking_beds, public.booking_house_contacts,
    public.booking_messages, public.booking_notifications from public, anon, authenticated;
grant select on public.bookings, public.booking_beds, public.booking_house_contacts,
    public.booking_messages, public.booking_notifications to authenticated;
grant update (read_at) on public.booking_notifications to authenticated;
grant insert, update on public.booking_house_contacts to authenticated;

create policy bookings_participants on public.bookings for select to authenticated
    using (requester_id = (select auth.uid()) or owner_id = (select private.current_owner_id()) or (select private.is_admin()));
create policy booking_beds_participants on public.booking_beds for select to authenticated
    using (exists (select 1 from public.bookings b where b.id = booking_id));
create policy booking_messages_participants on public.booking_messages for select to authenticated
    using (exists (select 1 from public.bookings b where b.id = booking_id));
create policy contacts_owner_manage on public.booking_house_contacts for all to authenticated
    using (owner_id = (select private.current_owner_id())) with check (owner_id = (select private.current_owner_id()));
create policy contacts_approved_read on public.booking_house_contacts for select to authenticated
    using (exists (select 1 from public.bookings b
        where b.house_id = booking_house_contacts.house_id
          and b.requester_id = (select auth.uid()) and b.status = 'approved'));
create policy notifications_self_read on public.booking_notifications for select to authenticated
    using (user_id = (select auth.uid()));
create policy notifications_self_update on public.booking_notifications for update to authenticated
    using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create function public.request_booking(
    room uuid, bed uuid, start_on date, months integer, people integer,
    applicant text, contact_phone text, note text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
    actor uuid := auth.uid();
    target record;
    bed_label text;
    booking uuid;
    today date := timezone('Asia/Manila', statement_timestamp())::date;
begin
    if actor is null then raise insufficient_privilege; end if;
    if months is null or months not between 1 and 12 or people is null or people not between 1 and 50
       or start_on is null or start_on not between today and (today + interval '365 days')::date
       or (bed is not null and people <> 1) then
        raise check_violation;
    end if;

    select r.label as room_name, h.id as house_id, h.name as house_name, h.owner_id, o.user_id
        into strict target from public.rooms r
        join public.houses h on h.id = r.house_id
        join public.owners o on o.id = h.owner_id
        where r.id = room and r.is_published and r.is_open and h.is_published and not h.admin_hidden;
    if actor = target.user_id then raise check_violation; end if;
    if bed is not null then
        select b.label into strict bed_label from public.beds b
            where b.id = bed and b.room_id = room and b.is_published;
    elsif people > (select count(*) from public.beds b where b.room_id = room and b.is_published) then
        raise check_violation;
    end if;

    insert into public.bookings (requester_id, owner_id, house_id, room_id, requested_bed_id,
        house_name, room_name, bed_name, applicant_name, phone, applicant_message,
        occupants, duration_months, move_in, ends_on)
    values (actor, target.owner_id, target.house_id, room, bed, target.house_name, target.room_name,
        bed_label, btrim(applicant), contact_phone, btrim(coalesce(note, '')), people, months, start_on,
        (start_on + make_interval(months => months))::date) returning id into booking;
    insert into public.booking_notifications (user_id, booking_id, kind)
    values (target.user_id, booking, 'requested');
    return booking;
end;
$$;

create function private.notify_booking_parties(booking uuid, actor uuid, event_kind text)
returns void language sql security definer set search_path = '' as $$
    insert into public.booking_notifications(user_id, booking_id, kind)
    select recipients.user_id, b.id, event_kind
    from public.bookings b left join public.owners o on o.id = b.owner_id
    cross join lateral (select b.requester_id as user_id union select o.user_id) recipients
    where b.id = booking and recipients.user_id is not null and recipients.user_id is distinct from actor;
$$;

create function public.expire_my_bookings()
returns void language plpgsql security definer set search_path = '' as $$
declare
    booking uuid;
    actor uuid := auth.uid();
begin
    if actor is null then raise insufficient_privilege; end if;
    for booking in
        update public.bookings b set status = 'declined', expired = true
        where b.status = 'pending' and b.expires_at <= statement_timestamp()
          and (b.requester_id = actor or b.owner_id = private.current_owner_id() or private.is_admin())
        returning b.id
    loop
        perform private.notify_booking_parties(booking, null, 'expired');
    end loop;
end;
$$;

create function public.change_booking(booking uuid, operation text, body text default '')
returns text language plpgsql security definer set search_path = '' as $$
declare
    entry public.bookings%rowtype;
    actor uuid := auth.uid();
    owner_access boolean;
    requested_stay daterange;
    selected uuid[];
    today date := timezone('Asia/Manila', statement_timestamp())::date;
begin
    if actor is null then raise insufficient_privilege; end if;
    select * into strict entry from public.bookings b where b.id = booking for update;
    owner_access := entry.owner_id is not null and entry.owner_id = private.current_owner_id();
    if not coalesce(owner_access, false) and actor <> entry.requester_id and not private.is_admin() then
        raise insufficient_privilege;
    end if;
    if entry.status = 'pending' and entry.expires_at <= statement_timestamp() then
        update public.bookings set status = 'declined', expired = true where id = booking;
        perform private.notify_booking_parties(booking, null, 'expired');
        return 'expired';
    end if;

    if operation = 'message' and (owner_access or actor = entry.requester_id) then
        insert into public.booking_messages(booking_id, sender_id, from_owner, body)
        values (booking, actor, owner_access, btrim(body));
        perform private.notify_booking_parties(booking, actor, 'message');
        return 'message';
    end if;
    if operation = 'flag' and (owner_access or actor = entry.requester_id or private.is_admin()) then
        update public.bookings set flagged = true where id = booking;
        return 'flagged';
    end if;
    if operation = 'clear_flag' and private.is_admin() then
        update public.bookings set flagged = false where id = booking;
        return 'flagged';
    end if;

    if operation = 'approve' and owner_access and entry.status = 'pending' then
        if entry.move_in < today or entry.house_id is null or entry.room_id is null
          or (entry.bed_name is not null and entry.requested_bed_id is null)
          or not exists (select 1 from public.rooms r join public.houses h on h.id = r.house_id
            where r.id = entry.room_id and r.is_published and r.is_open and h.is_published and not h.admin_hidden)
        then raise check_violation; end if;
        requested_stay := daterange(entry.move_in, entry.ends_on, '[)');
        -- Lock the same beds that tenant assignment locks. Recheck after waiting.
        perform 1 from public.beds b where b.room_id = entry.room_id order by b.id for update;
        select array_agg(candidate.id) into selected from (
            select b.id from public.beds b
            where b.room_id = entry.room_id and b.is_published
              and (entry.requested_bed_id is null or b.id = entry.requested_bed_id)
              and (b.is_available or exists (select 1 from public.tenants t
                  where t.bed_id = b.id and t.move_out_on > today and t.move_out_on <= entry.move_in))
              and not exists (select 1 from public.booking_beds h where h.bed_id = b.id and h.stay && requested_stay)
              and not exists (select 1 from public.tenants t where t.bed_id = b.id
                  and daterange(t.move_in_on, t.move_out_on, '[)') && requested_stay)
            order by b.id limit entry.occupants
        ) candidate;
        if coalesce(cardinality(selected), 0) <> entry.occupants then return 'unavailable'; end if;
        insert into public.booking_beds(booking_id, bed_id, stay)
        select booking, unnest(selected), requested_stay;
        entry.status := 'approved';
    elsif operation = 'decline' and owner_access and entry.status = 'pending' then
        entry.status := 'declined';
    elsif operation = 'cancel' and (owner_access or actor = entry.requester_id)
        and entry.status in ('pending','approved') then
        delete from public.booking_beds where booking_id = booking;
        update public.tenants set booking_id = null where booking_id = booking;
        entry.status := 'cancelled';
    elsif operation = 'complete' and owner_access and entry.status = 'approved' and today >= entry.ends_on then
        entry.status := 'completed';
    else
        raise check_violation;
    end if;
    update public.bookings set status = entry.status where id = booking;
    perform private.notify_booking_parties(booking, actor, entry.status);
    return entry.status;
end;
$$;

create function public.public_reserved_beds(listing_ids uuid[])
returns table(bed_id uuid)
language sql stable security definer set search_path = '' as $$
    select distinct held.bed_id from public.booking_beds held join public.bookings b on b.id = held.booking_id
    where b.status = 'approved' and b.house_id = any(listing_ids) and private.is_published_house(b.house_id)
      and (b.owner_id = private.current_owner_id() or private.is_published_room(b.room_id))
      and upper(held.stay) > timezone('Asia/Manila', statement_timestamp())::date;
$$;

create function public.listing_booking_calendar(listing_id uuid, calendar_start date, calendar_end date)
returns table(room_id uuid, room_name text, bed_id uuid, bed_name text, bed_open boolean,
    stay_start date, stay_end date, state text)
language sql stable security definer set search_path = '' as $$
    with published as (
        select r.id as room_id, r.label as room_name, b.id as bed_id, b.label as bed_name, b.is_available
        from public.rooms r join public.beds b on b.room_id = r.id
        where r.house_id = listing_id and r.is_open and r.is_published and b.is_published
          and private.is_published_house(listing_id)
          and calendar_end - calendar_start between 1 and 740
    )
    select p.room_id, p.room_name, p.bed_id, p.bed_name,
        p.is_available or exists (select 1 from public.tenants t where t.bed_id = p.bed_id
            and t.move_out_on > timezone('Asia/Manila', statement_timestamp())::date),
        dates.from_on, dates.until_on, dates.state
    from published p left join lateral (
        select greatest(lower(h.stay), calendar_start) as from_on, least(upper(h.stay), calendar_end) as until_on, 'reserved'::text as state
        from public.booking_beds h where h.bed_id = p.bed_id and h.stay && daterange(calendar_start, calendar_end, '[)')
        union all
        select greatest(t.move_in_on, calendar_start), least(coalesce(t.move_out_on, calendar_end), calendar_end), 'occupied'
        from public.tenants t where t.bed_id = p.bed_id and t.move_in_on < calendar_end
          and (t.move_out_on is null or t.move_out_on > calendar_start)
          and (t.move_out_on is null or t.move_out_on > t.move_in_on)
    ) dates on true;
$$;

alter table public.tenants add column booking_id uuid references public.bookings(id) on delete set null;

-- Retain the original assignment trigger. This second guard coordinates
-- with approvals through the bed lock and permits linked rent-tracker tenants.
create function private.guard_reserved_bed()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
    perform 1 from public.beds where id = new.bed_id for update;
    if new.booking_id is not null and not exists (
        select 1 from public.bookings b join public.booking_beds h on h.booking_id = b.id
        where b.id = new.booking_id and b.owner_id = new.owner_id and b.status in ('approved','completed') and h.bed_id = new.bed_id
    ) then
        raise check_violation using message = 'Booking is not allocated to this bed';
    end if;
    if exists (
        select 1 from public.booking_beds h
        where h.bed_id = new.bed_id and h.booking_id is distinct from new.booking_id
          and h.stay && daterange(new.move_in_on, new.move_out_on, '[)')
    ) then
        raise check_violation using message = 'Bed is reserved for these dates';
    end if;
    return new;
end;
$$;
create trigger guard_reserved_bed before insert or update of bed_id, move_in_on, move_out_on, booking_id
    on public.tenants for each row execute function private.guard_reserved_bed();

create function private.prevent_reserved_bed_delete()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
    if exists (select 1 from public.booking_beds h join public.bookings b on b.id = h.booking_id
        where h.bed_id = old.id and b.status = 'approved' and b.ends_on > timezone('Asia/Manila', statement_timestamp())::date) then
        raise foreign_key_violation using message = 'Bed has an active reservation';
    end if;
    return old;
end;
$$;
create trigger prevent_reserved_bed_delete before delete on public.beds
    for each row execute function private.prevent_reserved_bed_delete();

create or replace function public.adjust_room_vacancy(room_id uuid, available boolean)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
    owner uuid := private.current_owner_id();
    candidate uuid;
begin
    if not exists (
        select 1 from public.rooms as room where room.id = adjust_room_vacancy.room_id
            and room.owner_id = owner and room.is_open
    ) then
        raise no_data_found using message = 'Open room not found';
    end if;
    select bed.id into candidate from public.beds as bed
    where bed.room_id = adjust_room_vacancy.room_id and bed.owner_id = owner
        and bed.is_available <> available
        and not exists (
            select 1 from public.tenants
            where bed_id = bed.id and owner_id = owner
                and (move_out_on is null or move_out_on > timezone('Asia/Manila', statement_timestamp())::date)
        )
        and not exists (select 1 from public.booking_beds hold
            join public.bookings booking on booking.id = hold.booking_id
            where hold.bed_id = bed.id and booking.status = 'approved'
              and upper(hold.stay) > timezone('Asia/Manila', statement_timestamp())::date)
    order by bed.is_published desc, bed.label, bed.id
    limit 1 for update of bed;
    if candidate is null then
        raise no_data_found using message = 'No eligible bed';
    end if;
    update public.beds set is_available = available where id = candidate;
end;
$$;

revoke all on function private.notify_booking_parties(uuid, uuid, text), private.guard_reserved_bed(),
    private.prevent_reserved_bed_delete() from public, anon, authenticated;
revoke all on function public.request_booking(uuid, uuid, date, integer, integer, text, text, text),
    public.change_booking(uuid, text, text), public.expire_my_bookings(), public.public_reserved_beds(uuid[]),
    public.listing_booking_calendar(uuid, date, date) from public, anon, authenticated;
grant execute on function public.request_booking(uuid, uuid, date, integer, integer, text, text, text),
    public.change_booking(uuid, text, text), public.expire_my_bookings() to authenticated;
grant execute on function public.public_reserved_beds(uuid[]), public.listing_booking_calendar(uuid, date, date) to anon, authenticated;
commit;
