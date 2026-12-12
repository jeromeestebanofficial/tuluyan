begin;

alter table public.tenants
    add column monthly_rent_centavos integer check (monthly_rent_centavos >= 0),
    add column due_day smallint not null default 5 check (due_day between 1 and 31),
    add column deposit_advance_notes text not null default '' check (length(deposit_advance_notes) <= 2000),
    add column phone text check (phone ~ '^\+[1-9][0-9]{7,14}$'),
    add column messenger_handle text check (messenger_handle ~ '^[A-Za-z0-9.]{1,100}$');

update public.tenants as tenant
set monthly_rent_centavos = bed.monthly_rent_centavos
from public.beds as bed
where bed.id = tenant.bed_id;
alter table public.tenants alter column monthly_rent_centavos set not null;
-- Preserve inserts by older callers that only provided the bed and name.
alter table public.payments
    drop constraint payments_tenant_id_rent_month_key,
    add column method text check (method in ('cash', 'gcash', 'other')),
    add column reference_note text not null default '' check (length(reference_note) <= 500);

-- Serialize assignment changes on the affected beds. Existing duplicate
-- assignments can be ended individually, but new duplicates are rejected.
create function private.check_tenant_assignment()
returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare
    previous_bed uuid;
    assigning boolean;
    today date := timezone('Asia/Manila', statement_timestamp())::date;
begin
    if tg_op <> 'INSERT' then
        previous_bed := old.bed_id;
    end if;
    if tg_op = 'DELETE' then
        perform 1 from public.beds where id = previous_bed for update;
        return old;
    end if;

    if tg_op = 'INSERT' or (new.bed_id, new.move_out_on) is distinct from (old.bed_id, old.move_out_on) then
        perform 1 from public.beds where id in (previous_bed, new.bed_id) order by id for update;
        assigning := new.move_out_on is null
            or new.move_out_on > today;
        if assigning and exists (
            select 1 from public.tenants
            where bed_id = new.bed_id and owner_id = new.owner_id and id <> new.id
                and (move_out_on is null or move_out_on > today)
        ) then
            raise unique_violation using message = 'Bed already assigned';
        end if;
    end if;

    if new.monthly_rent_centavos is null then
        select monthly_rent_centavos into new.monthly_rent_centavos
        from public.beds where id = new.bed_id and owner_id = new.owner_id;
    end if;
    return new;
end;
$$;

create trigger check_tenant_assignment
before insert or update or delete on public.tenants
for each row execute function private.check_tenant_assignment();

create function private.sync_tenant_vacancy()
returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare
    today date := timezone('Asia/Manila', statement_timestamp())::date;
begin
    if tg_op = 'UPDATE' and (old.bed_id, old.move_out_on) is not distinct from (new.bed_id, new.move_out_on) then
        return null;
    end if;
    if tg_op <> 'INSERT' and (old.move_out_on is null or old.move_out_on > today) then
        if not exists (
            select 1 from public.tenants
            where bed_id = old.bed_id and owner_id = old.owner_id
                and (move_out_on is null or move_out_on > today)
        ) then
            update public.beds set is_available = true where id = old.bed_id and owner_id = old.owner_id;
        end if;
    end if;
    if tg_op <> 'DELETE' and (new.move_out_on is null or new.move_out_on > today) then
        update public.beds set is_available = false where id = new.bed_id and owner_id = new.owner_id;
    end if;
    return null;
end;
$$;

create trigger sync_tenant_vacancy
after insert or update or delete on public.tenants
for each row execute function private.sync_tenant_vacancy();

update public.beds as bed set is_available = false
where bed.is_available and exists (
    select 1 from public.tenants
    where bed_id = bed.id and (move_out_on is null or move_out_on > timezone('Asia/Manila', now())::date)
);

create function private.guard_occupied_bed()
returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
    if exists (
        select 1 from public.tenants
        where bed_id = new.id and owner_id = new.owner_id
          and (move_out_on is null or move_out_on > timezone('Asia/Manila', statement_timestamp())::date)
    ) then
        raise check_violation using message = 'Assigned bed cannot be made available';
    end if;
    return new;
end;
$$;

create trigger guard_occupied_bed
before update of is_available on public.beds
for each row when (new.is_available)
execute function private.guard_occupied_bed();

revoke execute on function private.check_tenant_assignment(), private.sync_tenant_vacancy(),
    private.guard_occupied_bed() from public, anon, authenticated;

-- A confirmation without a toggle preserves the current status atomically.
create or replace function public.confirm_room_vacancy(room_id uuid, available boolean)
returns void
language plpgsql security invoker set search_path = ''
as $$
begin
    update public.rooms
    set is_open = coalesce(available, is_open), vacancy_confirmed_at = statement_timestamp()
    where id = room_id and owner_id = (select private.current_owner_id());
    if not found then
        raise no_data_found using message = 'Room not found';
    end if;
end;
$$;

create function public.adjust_room_vacancy(room_id uuid, available boolean)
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
    order by bed.is_published desc, bed.label, bed.id
    limit 1 for update of bed;
    if candidate is null then
        raise no_data_found using message = 'No eligible bed';
    end if;
    update public.beds set is_available = available where id = candidate;
end;
$$;

revoke execute on function public.adjust_room_vacancy(uuid, boolean) from public, anon, authenticated;
grant execute on function public.adjust_room_vacancy(uuid, boolean) to authenticated;


-- Keep receipts immutable through the tracker. Serialize submissions for a
-- tenant so a repeated mark-paid request cannot record the balance twice.
create function public.mark_rent_paid(
    rental_tenant_id uuid, for_month date, paid_on date, paid_via text, note text
)
returns void
language plpgsql security invoker set search_path = ''
as $$
declare
    tenant public.tenants%rowtype;
    last_day date := (for_month + interval '1 month - 1 day')::date;
    today date := timezone('Asia/Manila', statement_timestamp())::date;
    balance integer;
begin
    select * into tenant from public.tenants
    where id = rental_tenant_id and owner_id = (select private.current_owner_id())
    for update;
    if not found then
        raise no_data_found using message = 'Tenant not found';
    end if;
    if for_month is null or extract(day from for_month) <> 1 or for_month > today
        or paid_on is null or paid_on > today or tenant.move_in_on > last_day
        or tenant.move_out_on < for_month or paid_via is null then
        raise check_violation using message = 'Invalid rent period or receipt';
    end if;

    select greatest(0, tenant.monthly_rent_centavos - coalesce(sum(amount_centavos), 0)) into balance
    from public.payments
    where tenant_id = tenant.id and rent_month = for_month and received_on is not null;
    if balance > 0 then
        delete from public.payments where tenant_id = tenant.id and rent_month = for_month and received_on is null;
        insert into public.payments (tenant_id, owner_id, rent_month, amount_centavos, received_on, method, reference_note)
        values (tenant.id, tenant.owner_id, for_month, balance, paid_on, paid_via, coalesce(note, ''));
    end if;
end;
$$;

create index payments_tenant_month_idx on public.payments (tenant_id, rent_month);
revoke execute on function public.mark_rent_paid(uuid, date, date, text, text) from public, anon, authenticated;
grant execute on function public.mark_rent_paid(uuid, date, date, text, text) to authenticated;

alter table public.inquiry_events drop constraint inquiry_events_event_type_check,
    add constraint inquiry_events_event_type_check check (event_type in (
        'inquiry_received', 'inquiry_answered', 'contact_messenger', 'contact_call', 'contact_sms', 'listing_view'
    ));
create index inquiry_events_owner_type_idx on public.inquiry_events (owner_id, event_type);

create function public.record_listing_view(listing_id uuid)
returns void
language sql security definer set search_path = ''
as $$
    insert into public.inquiry_events (owner_id, house_id, event_type)
    select owner_id, id, 'listing_view'
    from public.houses
    where id = listing_id and is_published;
$$;

revoke execute on function public.record_listing_view(uuid) from public, anon, authenticated;
grant execute on function public.record_listing_view(uuid) to anon, authenticated;

commit;
