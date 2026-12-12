begin;

create table public.owners (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
    display_name text not null,
    created_at timestamptz not null default now()
);

-- Privileged assignments are managed by a trusted database operator.
create table public.profiles (
    user_id uuid primary key references auth.users (id) on delete cascade,
    role text not null check (role in ('admin'))
);

-- Directory rows contain approximate locations and public listing details.
create table public.houses (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references public.owners (id) on delete cascade,
    slug text not null unique,
    name text not null,
    city text not null default 'Cabanatuan',
    barangay text not null,
    landmark text not null,
    school text not null,
    gender_policy text not null check (gender_policy in ('women_only', 'men_only', 'any_gender')),
    description text not null,
    amenities text[] not null default '{}',
    house_rules text[] not null default '{}',
    vacancy_confirmed_on date,
    admin_visited_at timestamptz,
    is_published boolean not null default false,
    created_at timestamptz not null default now(),
    unique (id, owner_id)
);

-- Composite foreign keys enforce the same owner throughout each relationship.
create table public.rooms (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null,
    house_id uuid not null,
    label text not null,
    is_published boolean not null default false,
    created_at timestamptz not null default now(),
    foreign key (house_id, owner_id) references public.houses (id, owner_id) on delete cascade,
    unique (id, owner_id),
    unique (house_id, label)
);

create table public.beds (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null,
    room_id uuid not null,
    label text not null,
    monthly_rent_centavos integer not null check (monthly_rent_centavos >= 0),
    is_available boolean not null default false,
    is_published boolean not null default false,
    created_at timestamptz not null default now(),
    foreign key (room_id, owner_id) references public.rooms (id, owner_id) on delete cascade,
    unique (id, owner_id),
    unique (room_id, label)
);

create table public.tenants (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null,
    bed_id uuid not null,
    display_name text not null,
    move_in_on date not null default (timezone('Asia/Manila', now())::date),
    move_out_on date check (move_out_on >= move_in_on),
    created_at timestamptz not null default now(),
    foreign key (bed_id, owner_id) references public.beds (id, owner_id) on delete restrict,
    unique (id, owner_id)
);

-- Records an owner's rent status for reference. No funds are handled.
create table public.payments (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null,
    tenant_id uuid not null,
    rent_month date not null check (extract(day from rent_month) = 1),
    amount_centavos integer not null check (amount_centavos >= 0),
    received_on date,
    created_at timestamptz not null default now(),
    foreign key (tenant_id, owner_id) references public.tenants (id, owner_id) on delete restrict,
    unique (tenant_id, rent_month)
);

create table public.photos (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null,
    house_id uuid not null,
    url text not null,
    alt_text text not null,
    sort_order integer not null default 0 check (sort_order >= 0),
    is_published boolean not null default false,
    created_at timestamptz not null default now(),
    foreign key (house_id, owner_id) references public.houses (id, owner_id) on delete cascade
);

create table public.inquiry_events (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null,
    house_id uuid not null,
    event_type text not null check (event_type in ('inquiry_received', 'inquiry_answered')),
    occurred_at timestamptz not null default now(),
    foreign key (house_id, owner_id) references public.houses (id, owner_id) on delete cascade
);

create index houses_owner_idx on public.houses (owner_id);
create index rooms_owner_idx on public.rooms (owner_id);
create index beds_owner_idx on public.beds (owner_id);
create index tenants_owner_idx on public.tenants (owner_id);
create index tenants_bed_idx on public.tenants (bed_id);
create index payments_owner_idx on public.payments (owner_id);
create index photos_owner_idx on public.photos (owner_id);
create index photos_house_idx on public.photos (house_id);
create index inquiry_events_owner_idx on public.inquiry_events (owner_id);
create index inquiry_events_house_idx on public.inquiry_events (house_id);

-- Enable RLS at creation time, before any application access is granted.
alter table public.owners enable row level security;
alter table public.profiles enable row level security;
alter table public.houses enable row level security;
alter table public.rooms enable row level security;
alter table public.beds enable row level security;
alter table public.tenants enable row level security;
alter table public.payments enable row level security;
alter table public.photos enable row level security;
alter table public.inquiry_events enable row level security;

commit;
