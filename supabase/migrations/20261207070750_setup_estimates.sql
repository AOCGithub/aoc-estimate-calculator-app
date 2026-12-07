create table public.setup_estimates (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 access_request_id uuid not null references public.access_requests(id) on delete restrict,
 services text[] not null check (cardinality(services) between 1 and 3 and services <@ array['chatgpt','claude','google','database']::text[] and not (services @> array['chatgpt','claude']::text[])),
 description text not null check (char_length(description) between 20 and 18000),
 answers jsonb not null check (jsonb_typeof(answers)='object' and octet_length(answers::text)<=100000),
 result jsonb not null check (jsonb_typeof(result)='object' and octet_length(result::text)<=100000),
 calculator_version text not null,
 pricing_version text not null
);
create index setup_estimates_request_created_idx on public.setup_estimates(access_request_id,created_at desc);
alter table public.setup_estimates enable row level security;
revoke all on public.setup_estimates from public,anon,authenticated,service_role;
grant insert on public.setup_estimates to service_role;
comment on table public.setup_estimates is 'Private immutable Setup estimates. Server calculated, saved only with intake-session consent. No browser read or write access.';
notify pgrst,'reload schema';
