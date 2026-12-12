begin;

-- A moderation hold survives subsequent owner edits or publication toggles.
alter table public.houses add column admin_hidden boolean not null default false;
create policy houses_admin_edit on public.houses
    for update to authenticated using ((select private.is_admin()))
    with check ((select private.is_admin()));

drop policy houses_public_read on public.houses;
create policy houses_public_read on public.houses
    for select to anon, authenticated using (is_published and not admin_hidden);

create or replace function private.is_published_house(lookup_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
    select exists (
        select 1 from public.houses where id = lookup_id and is_published and not admin_hidden
    );
$$;

create or replace function private.is_published_room(lookup_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
    select exists (
        select 1 from public.rooms as room
        join public.houses as house on house.id = room.house_id
        where room.id = lookup_id and room.is_published and house.is_published and not house.admin_hidden
    );
$$;

create or replace function public.record_contact_tap(listing_id uuid, channel text)
returns void
language sql security definer set search_path = ''
as $$
    insert into public.inquiry_events (owner_id, house_id, event_type)
    select house.owner_id, house.id, 'contact_' || channel
    from public.houses as house
    where house.id = listing_id and house.is_published and not house.admin_hidden
      and ((channel = 'messenger' and house.messenger_handle is not null)
        or (channel in ('call', 'sms') and house.public_phone is not null));
$$;

create or replace function public.record_listing_view(listing_id uuid)
returns void
language sql security definer set search_path = ''
as $$
    insert into public.inquiry_events (owner_id, house_id, event_type)
    select owner_id, id, 'listing_view'
    from public.houses
    where id = listing_id and is_published and not admin_hidden;
$$;

create function public.moderate_house(house_id uuid, publish boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
    if not private.is_admin() then
        raise insufficient_privilege using message = 'Admin role required';
    end if;
    update public.houses set admin_hidden = not publish, is_published = publish where id = house_id;
    if not found then
        raise no_data_found using message = 'House not found';
    end if;
end;
$$;

create policy owners_admin_read on public.owners
    for select to authenticated using ((select private.is_admin()));

create table public.owner_plans (
    owner_id uuid primary key references public.owners(id) on delete cascade,
    plan text not null check (plan in ('free', 'monthly')),
    paid_until date,
    received_on date,
    received_via text check (received_via in ('gcash', 'cash')),
    check ((received_on is null) = (received_via is null)),
    check (plan = 'monthly' or paid_until is null)
);
alter table public.owner_plans enable row level security;
revoke all on table public.owner_plans from public, anon, authenticated;
grant select, insert, update on public.owner_plans to authenticated;
grant all on public.owner_plans to service_role;
create policy owner_plans_admin on public.owner_plans
    for all to authenticated using ((select private.is_admin()))
    with check ((select private.is_admin()));

create function public.admin_inquiry_stats()
returns table(event_type text, total bigint)
language plpgsql stable security definer set search_path = ''
as $$
begin
    if not private.is_admin() then
        raise insufficient_privilege using message = 'Admin role required';
    end if;
    return query select e.event_type, count(*) from public.inquiry_events e
        group by e.event_type;
end;
$$;

revoke execute on function public.moderate_house(uuid, boolean), public.admin_inquiry_stats()
    from public, anon, authenticated;
grant execute on function public.moderate_house(uuid, boolean), public.admin_inquiry_stats()
    to authenticated;

commit;
