create table reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  river text not null,
  lat double precision not null check (lat between 12.9 and 16.6),
  lng double precision not null check (lng between -89.4 and -83.1),
  photo_url text,
  trash_type text not null,
  severity smallint not null check (severity between 1 and 5),
  summary text not null,
  demo boolean not null default false
);

create index reports_created_at_idx on reports (created_at desc);

create table attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index attempts_ip_created_idx on attempts (ip_hash, created_at);

alter table reports enable row level security;
alter table attempts enable row level security;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 4194304, array['image/jpeg']);

grant usage on schema public to service_role;
grant all on table reports, attempts to service_role;
grant usage, select on all sequences in schema public to service_role;
