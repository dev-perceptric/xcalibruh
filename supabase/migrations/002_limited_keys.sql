-- API keys and connected apps can be limited: read only, or drafts only. A key can also work in some brands only and
-- end on a date. Keys and apps that exist already keep full access.
alter table public.api_keys
  add column access text default 'full'::text not null,
  add column brand_ids uuid[],
  add column expires_at timestamp with time zone,
  add constraint api_keys_access_check check (access in ('read', 'draft', 'full')),
  -- Null is every brand. An empty list would be a key that reaches nothing.
  add constraint api_keys_brand_ids_check check (brand_ids is null or cardinality(brand_ids) > 0);

-- What the person picked when they connected the app: kept with the one-time code, then with the connection.
alter table public.oauth_codes
  add column access text default 'full'::text not null,
  add constraint oauth_codes_access_check check (access in ('read', 'draft', 'full'));
alter table public.oauth_grants
  add column access text default 'full'::text not null,
  add constraint oauth_grants_access_check check (access in ('read', 'draft', 'full'));
