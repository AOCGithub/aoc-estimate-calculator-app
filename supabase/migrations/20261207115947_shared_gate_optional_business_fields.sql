-- Applied using Supabase migration shared_gate_optional_business_fields.
-- Two-field shared entry; preserve historical rows, checks and privileges.
alter table public.access_requests alter column company drop not null;
alter table public.access_requests alter column website drop not null;
alter table public.access_requests alter column role drop not null;
comment on table public.access_requests is 'Private estimator access records. Current name-email entry retains only name and email; optional estimate/profile saving is separate. Historical review entries preserved. No browser access.';
