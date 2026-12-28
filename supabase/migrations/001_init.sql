-- Xcalibruh's database, from nothing: tables, rules, functions and the storage buckets. Run it once on an empty
-- Supabase project (as postgres). Later changes go in their own numbered files after this one.
--
-- The app reads and writes with the service role on the server. The browser only uploads files, through one-time signed
-- links, so anon and signed-in users get no table access. The row rules below still hold if access is ever given back.

create extension if not exists pgcrypto;
grant usage on schema public to authenticated, service_role, supabase_auth_admin;

-- Tables made later start closed too.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
do $$
begin
  if pg_has_role(current_user, 'supabase_admin', 'member') then
    execute 'alter default privileges for role supabase_admin in schema public revoke all on tables from anon, authenticated';
    execute 'alter default privileges for role supabase_admin in schema public revoke all on sequences from anon, authenticated';
  end if;
exception when undefined_object then null;
end $$;

-- ─────────────── tables ───────────────

create table public.agent_chats (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  user_id uuid not null,
  title text default 'New chat'::text not null,
  created_at timestamp with time zone default now() not null,
  starred boolean default false not null,
  updated_at timestamp with time zone default now() not null,
  constraint agent_chats_pkey primary key (id)
);
create index agent_chats_age on public.agent_chats using btree (created_at);
create index agent_chats_recent on public.agent_chats using btree (workspace_id, user_id, updated_at desc);
create index agent_chats_user on public.agent_chats using btree (user_id, workspace_id, created_at desc);

create table public.agent_messages (
  id bigint not null,
  chat_id uuid not null,
  role text not null,
  content jsonb not null,
  created_at timestamp with time zone default now() not null,
  constraint agent_messages_role_check check ((role = any (array['user'::text, 'assistant'::text]))),
  constraint agent_messages_pkey primary key (id)
);
create index agent_messages_age on public.agent_messages using btree (chat_id, created_at);
create index agent_messages_chat on public.agent_messages using btree (chat_id, id);

create table public.alerts (
  id bigint not null,
  workspace_id uuid not null,
  kind text not null,
  ref text not null,
  sent_at timestamp with time zone default now() not null,
  constraint alerts_kind_check check ((kind = any (array['post_failed'::text, 'reconnect'::text, 'credits'::text, 'topup_failed'::text]))),
  constraint alerts_kind_ref_key unique (kind, ref),
  constraint alerts_pkey primary key (id)
);

create table public.api_keys (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  user_id uuid not null,
  name text not null,
  prefix text not null,
  hash text not null,
  created_at timestamp with time zone default now() not null,
  last_used_at timestamp with time zone,
  constraint api_keys_name_check check (((char_length(name) >= 1) and (char_length(name) <= 60))),
  constraint api_keys_hash_key unique (hash),
  constraint api_keys_pkey primary key (id)
);
create index api_keys_ws on public.api_keys using btree (workspace_id, created_at);

create table public.app_errors (
  fingerprint text not null,
  message text not null,
  stack text,
  route text,
  machine text,
  count bigint default 1 not null,
  first_seen timestamp with time zone default now() not null,
  last_seen timestamp with time zone default now() not null,
  emailed_at timestamp with time zone,
  constraint app_errors_pkey primary key (fingerprint)
);
create index app_errors_last_seen on public.app_errors using btree (last_seen);

create table public.audit_events (
  id bigint not null,
  workspace_id uuid,
  actor_id uuid,
  actor_kind text not null,
  actor_label text,
  action text not null,
  target_type text,
  target_id text,
  target_label text,
  meta jsonb default '{}'::jsonb not null,
  ip_hash text,
  created_at timestamp with time zone default now() not null,
  constraint audit_events_action_check check ((action ~ '^[a-z_]+\.[a-z_]+$'::text)),
  constraint audit_events_actor_kind_check check ((actor_kind = any (array['user'::text, 'api'::text, 'app'::text, 'review_link'::text, 'system'::text]))),
  constraint audit_events_actor_label_check check ((char_length(actor_label) <= 200)),
  constraint audit_events_ip_hash_check check ((char_length(ip_hash) <= 64)),
  constraint audit_events_meta_check check ((pg_column_size(meta) <= 4096)),
  constraint audit_events_target_id_check check ((char_length(target_id) <= 100)),
  constraint audit_events_target_label_check check ((char_length(target_label) <= 200)),
  constraint audit_events_target_type_check check ((char_length(target_type) <= 40)),
  constraint audit_events_pkey primary key (id)
);
create index audit_events_actor on public.audit_events using btree (actor_id, created_at desc);
create index audit_events_age on public.audit_events using btree (created_at);
create index audit_events_ws on public.audit_events using btree (workspace_id, created_at desc);

create table public.auth_failures (
  user_id uuid not null,
  kind text not null,
  at timestamp with time zone default now() not null,
  constraint auth_failures_kind_check check ((kind = any (array['password'::text, 'mfa'::text])))
);
create index auth_failures_user on public.auth_failures using btree (user_id, kind, at desc);

create table public.brands (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  name text not null,
  color text default 'gray'::text not null,
  avatar text,
  needs_approval boolean default false not null,
  created_at timestamp with time zone default now() not null,
  credit_limit integer,
  voice text default ''::text not null,
  avoid text[] default '{}'::text[] not null,
  hashtags text[] default '{}'::text[] not null,
  constraint brands_color_check check ((color = any (array['gray'::text, 'violet'::text, 'green'::text, 'amber'::text, 'red'::text, 'turquoise'::text, 'sky'::text, 'pink'::text, 'yellow'::text]))),
  constraint brands_credit_limit_check check (((credit_limit is null) or ((credit_limit >= 0) and (credit_limit <= 10000000)))),
  constraint brands_name_check check (((char_length(name) >= 1) and (char_length(name) <= 60))),
  constraint brands_voice_check check ((char_length(voice) <= 1500)),
  constraint brands_pkey primary key (id)
);
create index brands_ws on public.brands using btree (workspace_id, created_at);

create table public.campaigns (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  brand_id uuid,
  name text not null,
  tone text default 'violet'::text not null,
  created_by uuid,
  created_at timestamp with time zone default now() not null,
  constraint campaigns_name_check check (((char_length(name) >= 1) and (char_length(name) <= 60))),
  constraint campaigns_pkey primary key (id)
);
create index campaigns_ws on public.campaigns using btree (workspace_id, created_at);

create table public.channel_groups (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  brand_id uuid,
  name text not null,
  channel_ids uuid[] not null,
  created_by uuid,
  created_at timestamp with time zone default now() not null,
  constraint channel_groups_channel_ids_check check (((cardinality(channel_ids) >= 1) and (cardinality(channel_ids) <= 60))),
  constraint channel_groups_name_check check (((char_length(name) >= 1) and (char_length(name) <= 60))),
  constraint channel_groups_pkey primary key (id)
);
create index channel_groups_ws on public.channel_groups using btree (workspace_id, created_at);

create table public.channel_lost (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  channel_id uuid not null,
  brand_id uuid,
  lost_at timestamp with time zone not null,
  resolved_at timestamp with time zone,
  constraint channel_lost_pkey primary key (id)
);
create unique index channel_lost_open on public.channel_lost using btree (channel_id) where (resolved_at is null);
create index channel_lost_recent on public.channel_lost using btree (workspace_id, lost_at desc);

create table public.channel_secrets (
  channel_id uuid not null,
  access_token text not null,
  refresh_token text,
  expires_at timestamp with time zone,
  extra jsonb default '{}'::jsonb not null,
  constraint channel_secrets_pkey primary key (channel_id)
);

create table public.channels (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  network text not null,
  account_id text not null,
  name text not null,
  username text,
  avatar text,
  status text default 'active'::text not null,
  created_at timestamp with time zone default now() not null,
  brand_id uuid,
  reconnect_at timestamp with time zone,
  text_limit integer,
  constraint channels_status_check check ((status = any (array['active'::text, 'reconnect'::text]))),
  constraint channels_text_limit_check check (((text_limit is null) or ((text_limit > 0) and (text_limit <= 100000)))),
  constraint channels_pkey primary key (id),
  constraint channels_workspace_id_network_account_id_key unique (workspace_id, network, account_id)
);
create index channels_brand on public.channels using btree (brand_id);

create table public.credit_entries (
  id bigint not null,
  workspace_id uuid not null,
  key text not null,
  kind text not null,
  seq integer default 0 not null,
  bucket text not null,
  period text,
  lot bigint,
  expires_at timestamp with time zone,
  amount integer not null,
  brand_id uuid,
  user_id uuid,
  tool text,
  model text,
  post_id uuid,
  note text,
  created_at timestamp with time zone default now() not null,
  constraint credit_entries_bucket_check check ((bucket = any (array['plan'::text, 'bought'::text]))),
  constraint credit_entries_check check (((kind = any (array['grant'::text, 'release'::text])) = (amount >= 0))),
  constraint credit_entries_key_check check (((char_length(key) >= 1) and (char_length(key) <= 200))),
  constraint credit_entries_kind_check check ((kind = any (array['grant'::text, 'hold'::text, 'release'::text, 'charge'::text]))),
  constraint credit_entries_pkey primary key (id)
);
create index credit_entries_brand on public.credit_entries using btree (brand_id, period) where (brand_id is not null);
create index credit_entries_holds on public.credit_entries using btree (created_at) where (kind = 'hold'::text);
create index credit_entries_key on public.credit_entries using btree (workspace_id, key);
create index credit_entries_lot on public.credit_entries using btree (lot) where (lot is not null);
create index credit_entries_lots on public.credit_entries using btree (workspace_id, expires_at) where ((bucket = 'bought'::text) and (kind = 'grant'::text));
create unique index credit_entries_once on public.credit_entries using btree (workspace_id, key, kind, seq, bucket, COALESCE(lot, (0)::bigint));
create index credit_entries_plan on public.credit_entries using btree (workspace_id, period) where (bucket = 'plan'::text);
create index credit_entries_recent on public.credit_entries using btree (workspace_id, created_at desc);

create table public.data_exports (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid,
  user_id uuid,
  kind text not null,
  status text default 'queued'::text not null,
  path text,
  size bigint,
  error text,
  created_at timestamp with time zone default now() not null,
  expires_at timestamp with time zone,
  constraint data_exports_error_check check ((char_length(error) <= 500)),
  constraint data_exports_kind_check check ((kind = any (array['account'::text, 'workspace'::text]))),
  constraint data_exports_path_check check ((char_length(path) <= 300)),
  constraint data_exports_size_check check (((size is null) or (size >= 0))),
  constraint data_exports_status_check check ((status = any (array['queued'::text, 'running'::text, 'ready'::text, 'failed'::text]))),
  constraint data_exports_pkey primary key (id)
);
create index data_exports_expires on public.data_exports using btree (expires_at) where (expires_at is not null);
create index data_exports_open on public.data_exports using btree (created_at) where (status = any (array['queued'::text, 'running'::text, 'failed'::text]));
create index data_exports_user on public.data_exports using btree (user_id, kind, created_at desc);

create table public.evergreen (
  post_id uuid not null,
  workspace_id uuid not null,
  every_weeks integer not null,
  next_at timestamp with time zone not null,
  last_at timestamp with time zone,
  last_post_id uuid,
  error text,
  created_by uuid,
  created_at timestamp with time zone default now() not null,
  constraint evergreen_every_weeks_check check (((every_weeks >= 1) and (every_weeks <= 52))),
  constraint evergreen_pkey primary key (post_id)
);
create index evergreen_due on public.evergreen using btree (next_at);
create index evergreen_ws on public.evergreen using btree (workspace_id);

create table public.feeds (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  brand_id uuid not null,
  url text not null,
  title text default ''::text not null,
  channel_ids uuid[] default '{}'::uuid[] not null,
  template text default '{title} {link}'::text not null,
  mode text default 'draft'::text not null,
  seen text[] default '{}'::text[] not null,
  last_item_guid text,
  active boolean default true not null,
  fetched_at timestamp with time zone,
  error text,
  created_by uuid,
  created_at timestamp with time zone default now() not null,
  constraint feeds_mode_check check ((mode = any (array['draft'::text, 'queue'::text]))),
  constraint feeds_template_check check (((char_length(template) >= 1) and (char_length(template) <= 1000))),
  constraint feeds_title_check check ((char_length(title) <= 200)),
  constraint feeds_url_check check (((url ~ '^https?://'::text) and (char_length(url) <= 2000))),
  constraint feeds_brand_id_url_key unique (brand_id, url),
  constraint feeds_pkey primary key (id)
);
create index feeds_due on public.feeds using btree (fetched_at NULLS FIRST) where active;
create index feeds_ws on public.feeds using btree (workspace_id, created_at);

create table public.generations (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  created_by uuid,
  kind text not null,
  model text not null,
  prompt text not null,
  aspect text,
  seconds integer,
  source_media_id uuid,
  endpoint text not null,
  input jsonb not null,
  request_id text,
  status_url text,
  response_url text,
  status text default 'queued'::text not null,
  error text,
  media_id uuid,
  tries integer default 0 not null,
  check_after timestamp with time zone default now() not null,
  locked_at timestamp with time zone,
  locked_by text,
  created_at timestamp with time zone default now() not null,
  finished_at timestamp with time zone,
  post_id uuid,
  credits integer default 0 not null,
  reason text,
  brand_id uuid,
  constraint generations_kind_check check ((kind = any (array['image'::text, 'video'::text]))),
  constraint generations_prompt_check check (((char_length(prompt) >= 1) and (char_length(prompt) <= 5000))),
  constraint generations_status_check check ((status = any (array['queued'::text, 'running'::text, 'done'::text, 'failed'::text]))),
  constraint generations_pkey primary key (id)
);
create index generations_month on public.generations using btree (workspace_id, created_at desc);
create index generations_open on public.generations using btree (check_after) where (status = any (array['queued'::text, 'running'::text]));
create index generations_post on public.generations using btree (post_id) where (post_id is not null);

create table public.inbox_items (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  channel_id uuid not null,
  kind text not null,
  network_id text not null,
  thread_id text not null,
  parent_id text,
  target_id uuid,
  post_remote_id text,
  post_url text,
  post_text text,
  url text,
  author_id text,
  author_name text default ''::text not null,
  author_handle text,
  author_avatar text,
  text text default ''::text not null,
  created_at timestamp with time zone not null,
  fetched_at timestamp with time zone default now() not null,
  mine boolean default false not null,
  status text default 'open'::text not null,
  liked boolean default false not null,
  like_ref text,
  hidden boolean default false not null,
  reply_text text,
  replied_at timestamp with time zone,
  replied_by uuid,
  extra jsonb default '{}'::jsonb not null,
  constraint inbox_items_kind_check check ((kind = any (array['comment'::text, 'reply'::text, 'mention'::text, 'dm'::text]))),
  constraint inbox_items_status_check check ((status = any (array['open'::text, 'done'::text]))),
  constraint inbox_items_channel_id_network_id_key unique (channel_id, network_id),
  constraint inbox_items_pkey primary key (id)
);
create index inbox_items_done_age on public.inbox_items using btree (created_at) where (status = 'done'::text);
create index inbox_items_list on public.inbox_items using btree (workspace_id, created_at desc) where (not mine);
create index inbox_items_open on public.inbox_items using btree (workspace_id) where ((status = 'open'::text) and (not mine));
create index inbox_items_thread on public.inbox_items using btree (channel_id, thread_id);

create table public.inbox_state (
  channel_id uuid not null,
  cursor text,
  fetched_at timestamp with time zone,
  error text,
  constraint inbox_state_pkey primary key (channel_id)
);

create table public.invites (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  email text not null,
  role text not null,
  brand_ids uuid[],
  token_hash text not null,
  token text not null,
  invited_by uuid,
  expires_at timestamp with time zone default (now() + '7 days'::interval) not null,
  accepted_at timestamp with time zone,
  accepted_by uuid,
  created_at timestamp with time zone default now() not null,
  constraint invites_email_check check (((char_length(email) >= 3) and (char_length(email) <= 320))),
  constraint invites_role_check check ((role = any (array['admin'::text, 'editor'::text, 'client'::text]))),
  constraint invites_pkey primary key (id),
  constraint invites_token_hash_key unique (token_hash)
);
create index invites_ws on public.invites using btree (workspace_id, created_at desc);

create table public.jobs (
  id bigint not null,
  kind text not null,
  payload jsonb default '{}'::jsonb not null,
  run_after timestamp with time zone default now() not null,
  attempts integer default 0 not null,
  max_attempts integer default 6 not null,
  locked_at timestamp with time zone,
  locked_by text,
  done_at timestamp with time zone,
  last_error text,
  created_at timestamp with time zone default now() not null,
  constraint jobs_pkey primary key (id)
);
create index jobs_done_age on public.jobs using btree (done_at) where (done_at is not null);
create index jobs_due on public.jobs using btree (run_after) where (done_at is null);
create index jobs_inbox_done on public.jobs using btree (done_at) where (kind = 'inbox'::text);
create index jobs_inbox_open on public.jobs using btree (((payload ->> 'channelId'::text))) where ((kind = 'inbox'::text) and (done_at is null));
create index jobs_pending_post on public.jobs using btree (((payload ->> 'postId'::text))) where ((done_at is null) and (kind = 'publish'::text));
create index jobs_workspace_delete on public.jobs using btree (((payload ->> 'workspaceId'::text))) where ((kind = 'workspace_delete'::text) and (done_at is null));

create table public.links (
  code text not null,
  workspace_id uuid not null,
  url text not null,
  clicks integer default 0 not null,
  created_at timestamp with time zone default now() not null,
  constraint links_code_check check ((code ~ '^[A-Za-z0-9]{6,12}$'::text)),
  constraint links_url_check check (((url ~ '^https?://'::text) and (char_length(url) <= 2000))),
  constraint links_pkey primary key (code)
);
create index links_ws on public.links using btree (workspace_id, url);

create table public.login_devices (
  user_id uuid not null,
  device text not null,
  label text default ''::text not null,
  first_seen timestamp with time zone default now() not null,
  last_seen timestamp with time zone default now() not null,
  constraint login_devices_device_check check (((char_length(device) >= 16) and (char_length(device) <= 64))),
  constraint login_devices_label_check check ((char_length(label) <= 80)),
  constraint login_devices_pkey primary key (user_id, device)
);

create table public.media (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  path text not null,
  name text not null,
  mime text not null,
  size bigint not null,
  created_by uuid,
  created_at timestamp with time zone default now() not null,
  alt text,
  brand_id uuid,
  thumb_path text,
  constraint media_thumb_path_check check (((thumb_path is null) or (char_length(thumb_path) <= 400))),
  constraint media_path_key unique (path),
  constraint media_pkey primary key (id)
);
create index media_brand on public.media using btree (workspace_id, brand_id);
create index media_ws_created on public.media using btree (workspace_id, created_at desc);

create table public.members (
  workspace_id uuid not null,
  user_id uuid not null,
  role text default 'owner'::text not null,
  created_at timestamp with time zone default now() not null,
  brand_ids uuid[],
  tips boolean default true not null,
  constraint members_role_check check ((role = any (array['owner'::text, 'admin'::text, 'editor'::text, 'client'::text]))),
  constraint members_pkey primary key (workspace_id, user_id)
);
create index members_user on public.members using btree (user_id);

create table public.metrics (
  channel_id uuid not null,
  workspace_id uuid not null,
  day date not null,
  followers integer,
  posts integer,
  impressions integer,
  engagements integer,
  constraint metrics_pkey primary key (channel_id, day)
);
create index metrics_day on public.metrics using btree (day);
create index metrics_ws_day on public.metrics using btree (workspace_id, day);

create table public.mfa_backup_codes (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  code_hash text not null,
  used_at timestamp with time zone,
  used_by uuid,
  created_at timestamp with time zone default now() not null,
  constraint mfa_backup_codes_code_hash_check check (((char_length(code_hash) >= 20) and (char_length(code_hash) <= 128))),
  constraint mfa_backup_codes_pkey primary key (id),
  constraint mfa_backup_codes_user_id_code_hash_key unique (user_id, code_hash)
);

create table public.notification_seen (
  user_id uuid not null,
  workspace_id uuid not null,
  seen_at timestamp with time zone default now() not null,
  constraint notification_seen_pkey primary key (user_id, workspace_id)
);

create table public.nurture_log (
  workspace_id uuid not null,
  user_id uuid not null,
  step text not null,
  period text default 'once'::text not null,
  sent_at timestamp with time zone default now() not null,
  constraint nurture_log_pkey primary key (workspace_id, user_id, step, period)
);

create table public.oauth_clients (
  id text not null,
  name text default 'MCP app'::text not null,
  redirect_uris text[] not null,
  created_at timestamp with time zone default now() not null,
  constraint oauth_clients_name_check check (((char_length(name) >= 1) and (char_length(name) <= 100))),
  constraint oauth_clients_pkey primary key (id)
);

create table public.oauth_codes (
  hash text not null,
  client_id text not null,
  workspace_id uuid not null,
  user_id uuid not null,
  redirect_uri text not null,
  challenge text not null,
  resource text,
  expires_at timestamp with time zone not null,
  used_at timestamp with time zone,
  grant_id uuid,
  constraint oauth_codes_pkey primary key (hash)
);

create table public.oauth_grants (
  id uuid default gen_random_uuid() not null,
  client_id text not null,
  workspace_id uuid not null,
  user_id uuid not null,
  created_at timestamp with time zone default now() not null,
  last_used_at timestamp with time zone,
  revoked_at timestamp with time zone,
  constraint oauth_grants_pkey primary key (id)
);
create index oauth_grants_ws on public.oauth_grants using btree (workspace_id, created_at);

create table public.oauth_states (
  state text not null,
  workspace_id uuid not null,
  user_id uuid not null,
  network text not null,
  verifier text,
  created_at timestamp with time zone default now() not null,
  input jsonb default '{}'::jsonb not null,
  brand_id uuid,
  constraint oauth_states_pkey primary key (state)
);
create index oauth_states_age on public.oauth_states using btree (created_at);

create table public.oauth_tokens (
  id uuid default gen_random_uuid() not null,
  grant_id uuid not null,
  access_hash text not null,
  refresh_hash text not null,
  access_expires_at timestamp with time zone not null,
  refresh_expires_at timestamp with time zone not null,
  rotated_at timestamp with time zone,
  created_at timestamp with time zone default now() not null,
  constraint oauth_tokens_access_hash_key unique (access_hash),
  constraint oauth_tokens_pkey primary key (id),
  constraint oauth_tokens_refresh_hash_key unique (refresh_hash)
);
create index oauth_tokens_grant on public.oauth_tokens using btree (grant_id);

create table public.policy_acceptances (
  user_id uuid not null,
  document text not null,
  version text not null,
  source text not null,
  accepted_at timestamp with time zone default now() not null,
  constraint policy_acceptances_document_check check ((document = any (array['terms'::text, 'privacy'::text, 'dpa'::text]))),
  constraint policy_acceptances_source_check check ((source = any (array['signup'::text, 'notice'::text]))),
  constraint policy_acceptances_version_check check ((char_length(version) <= 40)),
  constraint policy_acceptances_pkey primary key (user_id, document, version)
);

create table public.post_comments (
  id bigint not null,
  post_id uuid not null,
  workspace_id uuid not null,
  author uuid,
  author_name text default ''::text not null,
  kind text default 'comment'::text not null,
  body text default ''::text not null,
  created_at timestamp with time zone default now() not null,
  constraint post_comments_body_check check ((char_length(body) <= 2000)),
  constraint post_comments_kind_check check ((kind = any (array['comment'::text, 'approved'::text, 'rejected'::text]))),
  constraint post_comments_pkey primary key (id)
);
create index post_comments_decisions on public.post_comments using btree (workspace_id, created_at desc) where (kind = any (array['approved'::text, 'rejected'::text]));
create index post_comments_post on public.post_comments using btree (post_id, created_at);

create table public.post_metrics (
  target_id uuid not null,
  workspace_id uuid not null,
  channel_id uuid not null,
  fetched_at timestamp with time zone default now() not null,
  views integer,
  reach integer,
  impressions integer,
  likes integer,
  comments integer,
  shares integer,
  saves integer,
  clicks integer,
  engagement integer generated always as (((((COALESCE(likes, 0) + COALESCE(comments, 0)) + COALESCE(shares, 0)) + COALESCE(saves, 0)) + COALESCE(clicks, 0))) STORED,
  constraint post_metrics_pkey primary key (target_id)
);
create index post_metrics_ws on public.post_metrics using btree (workspace_id);

create table public.post_targets (
  id uuid default gen_random_uuid() not null,
  post_id uuid not null,
  workspace_id uuid not null,
  channel_id uuid not null,
  status text default 'pending'::text not null,
  remote_id text,
  url text,
  error text,
  published_at timestamp with time zone,
  text text,
  settings jsonb default '{}'::jsonb not null,
  note text,
  deleted_at timestamp with time zone,
  parts jsonb default '[]'::jsonb not null,
  failed_at timestamp with time zone,
  constraint post_targets_status_check check ((status = any (array['pending'::text, 'publishing'::text, 'published'::text, 'failed'::text]))),
  constraint post_targets_pkey primary key (id),
  constraint post_targets_post_id_channel_id_key unique (post_id, channel_id)
);
create index post_targets_failed on public.post_targets using btree (workspace_id, failed_at desc) where (status = 'failed'::text);
create index post_targets_published on public.post_targets using btree (workspace_id, published_at) where (status = 'published'::text);
create index post_targets_published_recent on public.post_targets using btree (published_at desc) where (status = 'published'::text);

create table public.posts (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  created_by uuid,
  text text default ''::text not null,
  media_ids uuid[] default '{}'::uuid[] not null,
  status text default 'draft'::text not null,
  publish_at timestamp with time zone,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  brand_id uuid,
  submitted_by uuid,
  thread jsonb default '[]'::jsonb not null,
  campaign_id uuid,
  constraint posts_status_check check ((status = any (array['draft'::text, 'review'::text, 'scheduled'::text, 'publishing'::text, 'published'::text, 'partial'::text, 'failed'::text, 'deleted'::text]))),
  constraint posts_pkey primary key (id)
);
create index posts_brand_calendar on public.posts using btree (brand_id, publish_at);
create index posts_calendar on public.posts using btree (workspace_id, publish_at);
create index posts_campaign on public.posts using btree (campaign_id) where (campaign_id is not null);
create index posts_in_review on public.posts using btree (workspace_id, updated_at desc) where (status = 'review'::text);

create table public.rate_counts (
  bucket text not null,
  window_start timestamp with time zone not null,
  count integer default 0 not null,
  constraint rate_counts_bucket_check check ((char_length(bucket) <= 200)),
  constraint rate_counts_pkey primary key (bucket, window_start)
);
create index rate_counts_window on public.rate_counts using btree (window_start);

create table public.reports (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  brand_id uuid,
  name text not null,
  range_days text default '30'::text not null,
  sections jsonb default '["summary", "growth", "top", "best", "formats", "channels"]'::jsonb not null,
  notes text default ''::text not null,
  schedule text default 'none'::text not null,
  send_to text[] default '{}'::text[] not null,
  queued_period text,
  last_sent_at timestamp with time zone,
  token_hash text not null,
  token text not null,
  logo_media_id uuid,
  accent text,
  created_by uuid,
  created_at timestamp with time zone default now() not null,
  constraint reports_accent_check check ((accent ~ '^#[0-9a-fA-F]{6}$'::text)),
  constraint reports_name_check check (((char_length(name) >= 1) and (char_length(name) <= 80))),
  constraint reports_notes_check check ((char_length(notes) <= 5000)),
  constraint reports_range_days_check check ((range_days = any (array['7'::text, '30'::text, '90'::text, 'last_month'::text]))),
  constraint reports_schedule_check check ((schedule = any (array['none'::text, 'weekly'::text, 'monthly'::text]))),
  constraint reports_sections_check check ((jsonb_typeof(sections) = 'array'::text)),
  constraint reports_send_to_check check ((cardinality(send_to) <= 20)),
  constraint reports_pkey primary key (id),
  constraint reports_token_hash_key unique (token_hash)
);
create index reports_scheduled on public.reports using btree (schedule) where (schedule <> 'none'::text);
create index reports_ws on public.reports using btree (workspace_id, created_at);

create table public.review_links (
  brand_id uuid not null,
  workspace_id uuid not null,
  token_hash text not null,
  token text not null,
  created_by uuid,
  created_at timestamp with time zone default now() not null,
  constraint review_links_pkey primary key (brand_id),
  constraint review_links_token_hash_key unique (token_hash)
);

create table public.runner_beats (
  machine text not null,
  beat_at timestamp with time zone default now() not null,
  started_at timestamp with time zone default now() not null,
  version text,
  constraint runner_beats_pkey primary key (machine)
);

create table public.signatures (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  brand_id uuid,
  name text not null,
  text text not null,
  is_default boolean default false not null,
  created_by uuid,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  constraint signatures_name_check check (((char_length(name) >= 1) and (char_length(name) <= 60))),
  constraint signatures_text_check check (((char_length(text) >= 1) and (char_length(text) <= 500))),
  constraint signatures_pkey primary key (id)
);
create unique index signatures_default_brand on public.signatures using btree (brand_id) where (is_default and (brand_id is not null));
create unique index signatures_default_ws on public.signatures using btree (workspace_id) where (is_default and (brand_id is null));
create index signatures_ws on public.signatures using btree (workspace_id, created_at);

create table public.snippets (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  name text not null,
  body text not null,
  created_at timestamp with time zone default now() not null,
  constraint snippets_body_check check (((char_length(body) >= 1) and (char_length(body) <= 3000))),
  constraint snippets_name_check check (((char_length(name) >= 1) and (char_length(name) <= 60))),
  constraint snippets_pkey primary key (id)
);
create index snippets_ws on public.snippets using btree (workspace_id, created_at desc);

create table public.subprocessor_notice_sends (
  vendor_id text not null,
  starts date not null,
  email_hash text not null,
  sent_at timestamp with time zone default now() not null,
  constraint subprocessor_notice_sends_pkey primary key (vendor_id, starts, email_hash)
);

create table public.subprocessor_notices (
  vendor_id text not null,
  starts date not null,
  created_at timestamp with time zone default now() not null,
  done_at timestamp with time zone,
  constraint subprocessor_notices_pkey primary key (vendor_id, starts)
);

create table public.subprocessor_subscribers (
  id uuid default gen_random_uuid() not null,
  email text not null,
  confirm_hash text,
  confirmed_at timestamp with time zone,
  unsub_hash text not null,
  unsub_sealed text not null,
  unsubscribed_at timestamp with time zone,
  created_at timestamp with time zone default now() not null,
  constraint subprocessor_subscribers_email_check check ((char_length(email) <= 254)),
  constraint subprocessor_subscribers_email_key unique (email),
  constraint subprocessor_subscribers_pkey primary key (id),
  constraint subprocessor_subscribers_unsub_hash_key unique (unsub_hash)
);
create index subprocessor_subscribers_confirm on public.subprocessor_subscribers using btree (confirm_hash) where (confirm_hash is not null);

create table public.upkeep_runs (
  name text not null,
  ran_at timestamp with time zone not null,
  ran_by text not null,
  busy_until timestamp with time zone,
  constraint upkeep_runs_pkey primary key (name)
);

create table public.webhook_deliveries (
  id bigint not null,
  webhook_id uuid not null,
  workspace_id uuid not null,
  event text not null,
  event_id text not null,
  body text not null,
  attempts integer default 0 not null,
  max_attempts integer default 8 not null,
  run_after timestamp with time zone default now() not null,
  locked_at timestamp with time zone,
  locked_by text,
  done_at timestamp with time zone,
  status integer,
  error text,
  created_at timestamp with time zone default now() not null,
  constraint webhook_deliveries_pkey primary key (id)
);
create index webhook_deliveries_done on public.webhook_deliveries using btree (done_at) where (done_at is not null);
create index webhook_deliveries_due on public.webhook_deliveries using btree (run_after) where (done_at is null);
create index webhook_deliveries_hook on public.webhook_deliveries using btree (webhook_id, created_at desc);

create table public.webhooks (
  id uuid default gen_random_uuid() not null,
  workspace_id uuid not null,
  created_by uuid,
  url text not null,
  events text[] not null,
  secret text not null,
  enabled boolean default true not null,
  failures integer default 0 not null,
  last_status integer,
  last_error text,
  last_delivered_at timestamp with time zone,
  created_at timestamp with time zone default now() not null,
  constraint webhooks_events_check check ((cardinality(events) > 0)),
  constraint webhooks_url_check check (((char_length(url) >= 10) and (char_length(url) <= 2000))),
  constraint webhooks_pkey primary key (id)
);
create index webhooks_ws on public.webhooks using btree (workspace_id);

create table public.workspaces (
  id uuid default gen_random_uuid() not null,
  name text not null,
  timezone text default 'UTC'::text not null,
  created_at timestamp with time zone default now() not null,
  queue jsonb default '[]'::jsonb not null,
  plan text default 'free'::text not null,
  plan_status text,
  stripe_customer_id text,
  stripe_subscription_id text,
  trial_ends_at timestamp with time zone default (now() + '14 days'::interval),
  current_period_end timestamp with time zone,
  billing_interval text,
  credit_anchor timestamp with time zone,
  auto_topup_pack integer,
  auto_topup_max integer default 2 not null,
  topup_wanted_at timestamp with time zone,
  deleting_at timestamp with time zone,
  require_mfa boolean default false not null,
  constraint workspaces_auto_topup_max_check check (((auto_topup_max >= 1) and (auto_topup_max <= 10))),
  constraint workspaces_auto_topup_pack_check check ((auto_topup_pack = any (array[1000, 5000, 20000]))),
  constraint workspaces_billing_interval_check check ((billing_interval = any (array['month'::text, 'year'::text]))),
  constraint workspaces_plan_check check ((plan = any (array['free'::text, 'solo'::text, 'creator'::text, 'pro'::text, 'agency'::text]))),
  constraint workspaces_pkey primary key (id)
);
create index workspaces_deleting on public.workspaces using btree (deleting_at) where (deleting_at is not null);
create unique index workspaces_stripe_customer on public.workspaces using btree (stripe_customer_id) where (stripe_customer_id is not null);

create sequence public.agent_messages_id_seq
    start with 1
    increment by 1
    no minvalue
    no maxvalue
    cache 1;
create sequence public.alerts_id_seq
    start with 1
    increment by 1
    no minvalue
    no maxvalue
    cache 1;
alter table public.audit_events alter column id add generated always as identity (
    sequence NAME public.audit_events_id_seq
    start with 1
    increment by 1
    no minvalue
    no maxvalue
    cache 1
);
alter table public.credit_entries alter column id add generated always as identity (
    sequence NAME public.credit_entries_id_seq
    start with 1
    increment by 1
    no minvalue
    no maxvalue
    cache 1
);
create sequence public.jobs_id_seq
    start with 1
    increment by 1
    no minvalue
    no maxvalue
    cache 1;
create sequence public.post_comments_id_seq
    start with 1
    increment by 1
    no minvalue
    no maxvalue
    cache 1;
alter table public.webhook_deliveries alter column id add generated always as identity (
    sequence NAME public.webhook_deliveries_id_seq
    start with 1
    increment by 1
    no minvalue
    no maxvalue
    cache 1
);
alter sequence public.agent_messages_id_seq owned by public.agent_messages.id;
alter sequence public.alerts_id_seq owned by public.alerts.id;
alter sequence public.jobs_id_seq owned by public.jobs.id;
alter sequence public.post_comments_id_seq owned by public.post_comments.id;
alter table only public.agent_messages alter column id set default nextval('public.agent_messages_id_seq'::regclass);
alter table only public.alerts alter column id set default nextval('public.alerts_id_seq'::regclass);
alter table only public.jobs alter column id set default nextval('public.jobs_id_seq'::regclass);
alter table only public.post_comments alter column id set default nextval('public.post_comments_id_seq'::regclass);
-- ─────────────── links between tables ───────────────

alter table public.agent_chats add constraint agent_chats_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.agent_chats add constraint agent_chats_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.agent_messages add constraint agent_messages_chat_id_fkey foreign key (chat_id) references public.agent_chats(id) on delete cascade;
alter table public.alerts add constraint alerts_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.api_keys add constraint api_keys_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.api_keys add constraint api_keys_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.audit_events add constraint audit_events_actor_id_fkey foreign key (actor_id) references auth.users(id) on delete set null;
alter table public.audit_events add constraint audit_events_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.brands add constraint brands_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.campaigns add constraint campaigns_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete cascade;
alter table public.campaigns add constraint campaigns_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.campaigns add constraint campaigns_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.channel_groups add constraint channel_groups_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete cascade;
alter table public.channel_groups add constraint channel_groups_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.channel_groups add constraint channel_groups_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.channel_lost add constraint channel_lost_channel_id_fkey foreign key (channel_id) references public.channels(id) on delete cascade;
alter table public.channel_lost add constraint channel_lost_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.channel_secrets add constraint channel_secrets_channel_id_fkey foreign key (channel_id) references public.channels(id) on delete cascade;
alter table public.channels add constraint channels_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete set null;
alter table public.channels add constraint channels_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.credit_entries add constraint credit_entries_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete set null;
alter table public.credit_entries add constraint credit_entries_lot_fkey foreign key (lot) references public.credit_entries(id);
alter table public.credit_entries add constraint credit_entries_user_id_fkey foreign key (user_id) references auth.users(id) on delete set null;
alter table public.credit_entries add constraint credit_entries_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.data_exports add constraint data_exports_user_id_fkey foreign key (user_id) references auth.users(id) on delete set null;
alter table public.data_exports add constraint data_exports_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete set null;
alter table public.evergreen add constraint evergreen_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.evergreen add constraint evergreen_last_post_id_fkey foreign key (last_post_id) references public.posts(id) on delete set null;
alter table public.evergreen add constraint evergreen_post_id_fkey foreign key (post_id) references public.posts(id) on delete cascade;
alter table public.evergreen add constraint evergreen_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.feeds add constraint feeds_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete cascade;
alter table public.feeds add constraint feeds_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.feeds add constraint feeds_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.generations add constraint generations_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete set null;
alter table public.generations add constraint generations_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.generations add constraint generations_media_id_fkey foreign key (media_id) references public.media(id) on delete set null;
alter table public.generations add constraint generations_post_id_fkey foreign key (post_id) references public.posts(id) on delete set null;
alter table public.generations add constraint generations_source_media_id_fkey foreign key (source_media_id) references public.media(id) on delete set null;
alter table public.generations add constraint generations_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.inbox_items add constraint inbox_items_channel_id_fkey foreign key (channel_id) references public.channels(id) on delete cascade;
alter table public.inbox_items add constraint inbox_items_replied_by_fkey foreign key (replied_by) references auth.users(id) on delete set null;
alter table public.inbox_items add constraint inbox_items_target_id_fkey foreign key (target_id) references public.post_targets(id) on delete set null;
alter table public.inbox_items add constraint inbox_items_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.inbox_state add constraint inbox_state_channel_id_fkey foreign key (channel_id) references public.channels(id) on delete cascade;
alter table public.invites add constraint invites_accepted_by_fkey foreign key (accepted_by) references auth.users(id) on delete set null;
alter table public.invites add constraint invites_invited_by_fkey foreign key (invited_by) references auth.users(id) on delete set null;
alter table public.invites add constraint invites_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.links add constraint links_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.login_devices add constraint login_devices_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.media add constraint media_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete set null;
alter table public.media add constraint media_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.media add constraint media_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.members add constraint members_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.members add constraint members_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.metrics add constraint metrics_channel_id_fkey foreign key (channel_id) references public.channels(id) on delete cascade;
alter table public.metrics add constraint metrics_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.mfa_backup_codes add constraint mfa_backup_codes_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.notification_seen add constraint notification_seen_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.notification_seen add constraint notification_seen_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.nurture_log add constraint nurture_log_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.oauth_codes add constraint oauth_codes_client_id_fkey foreign key (client_id) references public.oauth_clients(id) on delete cascade;
alter table public.oauth_codes add constraint oauth_codes_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.oauth_codes add constraint oauth_codes_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.oauth_grants add constraint oauth_grants_client_id_fkey foreign key (client_id) references public.oauth_clients(id) on delete cascade;
alter table public.oauth_grants add constraint oauth_grants_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.oauth_grants add constraint oauth_grants_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.oauth_states add constraint oauth_states_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete set null;
alter table public.oauth_states add constraint oauth_states_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.oauth_states add constraint oauth_states_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.oauth_tokens add constraint oauth_tokens_grant_id_fkey foreign key (grant_id) references public.oauth_grants(id) on delete cascade;
alter table public.policy_acceptances add constraint policy_acceptances_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.post_comments add constraint post_comments_author_fkey foreign key (author) references auth.users(id) on delete set null;
alter table public.post_comments add constraint post_comments_post_id_fkey foreign key (post_id) references public.posts(id) on delete cascade;
alter table public.post_comments add constraint post_comments_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.post_metrics add constraint post_metrics_channel_id_fkey foreign key (channel_id) references public.channels(id) on delete cascade;
alter table public.post_metrics add constraint post_metrics_target_id_fkey foreign key (target_id) references public.post_targets(id) on delete cascade;
alter table public.post_metrics add constraint post_metrics_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.post_targets add constraint post_targets_channel_id_fkey foreign key (channel_id) references public.channels(id) on delete cascade;
alter table public.post_targets add constraint post_targets_post_id_fkey foreign key (post_id) references public.posts(id) on delete cascade;
alter table public.post_targets add constraint post_targets_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.posts add constraint posts_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete set null;
alter table public.posts add constraint posts_campaign_id_fkey foreign key (campaign_id) references public.campaigns(id) on delete set null;
alter table public.posts add constraint posts_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.posts add constraint posts_submitted_by_fkey foreign key (submitted_by) references auth.users(id) on delete set null;
alter table public.posts add constraint posts_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.reports add constraint reports_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete cascade;
alter table public.reports add constraint reports_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.reports add constraint reports_logo_media_id_fkey foreign key (logo_media_id) references public.media(id) on delete set null;
alter table public.reports add constraint reports_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.review_links add constraint review_links_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete cascade;
alter table public.review_links add constraint review_links_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.review_links add constraint review_links_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.signatures add constraint signatures_brand_id_fkey foreign key (brand_id) references public.brands(id) on delete cascade;
alter table public.signatures add constraint signatures_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.signatures add constraint signatures_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.snippets add constraint snippets_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.subprocessor_notice_sends add constraint subprocessor_notice_sends_vendor_id_starts_fkey foreign key (vendor_id, starts) references public.subprocessor_notices(vendor_id, starts) on delete cascade;
alter table public.webhook_deliveries add constraint webhook_deliveries_webhook_id_fkey foreign key (webhook_id) references public.webhooks(id) on delete cascade;
alter table public.webhook_deliveries add constraint webhook_deliveries_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.webhooks add constraint webhooks_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;
alter table public.webhooks add constraint webhooks_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;

-- ─────────────── functions ───────────────

create function public.attach_generation(g uuid) returns void
    language sql security definer
    set search_path to 'public'
    as $$
  update public.posts p
  set media_ids = array_append(p.media_ids, gen.media_id), updated_at = now()
  from public.generations gen
  where gen.id = g and gen.post_id = p.id and gen.workspace_id = p.workspace_id
    and gen.status = 'done' and gen.media_id is not null and gen.kind <> 'audio'
    and not (gen.media_id = any (p.media_ids))
    and p.status in ('draft', 'review')
$$;

create function public.audit_events_guard() returns trigger
    language plpgsql
    as $$
begin
  if tg_op = 'UPDATE' then
    if old.actor_id is not null and new.actor_id is null and (to_jsonb(new) - 'actor_id') = (to_jsonb(old) - 'actor_id') then
      return new;
    end if;
    raise exception 'audit events can''t be changed';
  end if;
  if old.created_at < now() - interval '365 days'
     or (old.workspace_id is not null and not exists (select 1 from public.workspaces w where w.id = old.workspace_id)) then
    return old;
  end if;
  raise exception 'audit events are kept for 365 days';
end $$;

create function public.auth_attempt_decision(p_user uuid, p_kind text, p_valid boolean) returns jsonb
    language plpgsql security definer
    set search_path to ''
    as $$
declare
  wrong int;
begin
  select count(*) into wrong from public.auth_failures
  where user_id = p_user and kind = p_kind and at > now() - interval '15 minutes';
  if wrong >= 5 then
    return jsonb_build_object(
      'decision', 'reject',
      'message', case when p_kind = 'mfa' then 'Too many wrong codes. Try again in 15 minutes.' else 'Too many wrong tries. Try again in 15 minutes, or reset your password.' end,
      'should_logout_user', false
    );
  end if;
  if p_valid then
    delete from public.auth_failures where user_id = p_user and kind = p_kind;
  else
    insert into public.auth_failures (user_id, kind) values (p_user, p_kind);
    delete from public.auth_failures where at < now() - interval '1 day';
  end if;
  return jsonb_build_object('decision', 'continue');
end $$;

create function public.channel_lost_track() returns trigger
    language plpgsql
    as $$
begin
  if new.status = 'reconnect' and (tg_op = 'INSERT' or old.status is distinct from 'reconnect') then
    insert into public.channel_lost (workspace_id, channel_id, brand_id, lost_at)
      values (new.workspace_id, new.id, new.brand_id, coalesce(new.reconnect_at, now()))
      on conflict (channel_id) where resolved_at is null do nothing;
  elsif tg_op = 'UPDATE' and old.status = 'reconnect' and new.status <> 'reconnect' then
    update public.channel_lost set resolved_at = now() where channel_id = new.id and resolved_at is null;
  end if;
  return new;
end $$;

create function public.claim_export_jobs(worker text, n integer) returns setof public.jobs
    language sql security definer
    set search_path to 'public'
    as $$
  update public.jobs set locked_at = now(), locked_by = worker, attempts = attempts + 1
  where id in (
    select id from public.jobs
    where done_at is null and run_after <= now() and attempts < max_attempts and kind = 'data_export'
      and (locked_at is null or locked_at < now() - interval '10 minutes')
    order by run_after
    limit n
    for update skip locked
  )
  returning *
$$;

create function public.claim_generations(worker text, n integer) returns setof public.generations
    language sql security definer
    set search_path to 'public'
    as $$
  update public.generations set locked_at = now(), locked_by = worker
  where id in (
    select id from public.generations
    where status in ('queued', 'running') and check_after <= now()
      and (locked_at is null or locked_at < now() - interval '5 minutes')
    order by check_after
    limit n
    for update skip locked
  )
  returning *
$$;

create function public.claim_inbox_jobs(worker text, n integer) returns setof public.jobs
    language sql security definer
    set search_path to 'public'
    as $$
  update public.jobs set locked_at = now(), locked_by = worker, attempts = attempts + 1
  where id in (
    select id from public.jobs
    where done_at is null and run_after <= now() and attempts < max_attempts and kind = 'inbox'
      and (locked_at is null or locked_at < now() - interval '10 minutes')
    order by run_after
    limit n
    for update skip locked
  )
  returning *
$$;

create function public.claim_jobs(worker text, n integer) returns setof public.jobs
    language sql security definer
    set search_path to 'public'
    as $$
  update public.jobs set locked_at = now(), locked_by = worker, attempts = attempts + 1
  where id in (
    select id from public.jobs
    where done_at is null and run_after <= now() and attempts < max_attempts and kind not in ('inbox', 'data_export')
      and (locked_at is null or locked_at < now() - interval '10 minutes')
    order by run_after
    limit n
    for update skip locked
  )
  returning *
$$;

create function public.claim_webhook_deliveries(worker text, n integer) returns setof public.webhook_deliveries
    language sql security definer
    set search_path to 'public'
    as $$
  update public.webhook_deliveries set locked_at = now(), locked_by = worker, attempts = attempts + 1
  where id in (
    select id from public.webhook_deliveries
    where done_at is null and run_after <= now() and attempts < max_attempts
      and (locked_at is null or locked_at < now() - interval '2 minutes')
    order by run_after
    limit n
    for update skip locked
  )
  returning *
$$;

create function public.credit_brand_used(ws uuid, p_period text) returns table(brand_id uuid, used bigint)
    language sql stable security definer
    set search_path to 'public'
    as $$
  select brand_id, -sum(amount) from public.credit_entries
  where workspace_id = ws and brand_id is not null and period = p_period and kind <> 'grant'
  group by brand_id
$$;

create function public.credit_grant(ws uuid, p_key text, p_bucket text, p_period text, p_amount integer, p_expires timestamp with time zone, p_note text default null::text) returns boolean
    language plpgsql security definer
    set search_path to 'public'
    as $$
begin
  if p_amount is null or p_amount <= 0 then raise exception 'grant must be more than 0'; end if;
  if p_bucket = 'plan' and p_period is null then raise exception 'plan credits need a period'; end if;
  if p_bucket = 'bought' and p_expires is null then raise exception 'bought credits need an end date'; end if;
  if p_bucket not in ('plan', 'bought') then raise exception 'unknown bucket %', p_bucket; end if;
  perform public.credit_lock(ws);
  if exists (select 1 from public.credit_entries where workspace_id = ws and key = p_key and kind = 'grant') then
    return false;
  end if;
  insert into public.credit_entries (workspace_id, key, kind, bucket, period, expires_at, amount, note)
  values (ws, p_key, 'grant', p_bucket, case when p_bucket = 'plan' then p_period end, case when p_bucket = 'bought' then p_expires end, p_amount, p_note);
  return true;
end $$;

create function public.credit_left(ws uuid, p_period text) returns table(plan bigint, bought bigint)
    language sql stable security definer
    set search_path to 'public'
    as $$
  select
    greatest(0, coalesce((select sum(amount) from public.credit_entries where workspace_id = ws and bucket = 'plan' and period = p_period), 0)),
    greatest(0, coalesce((
      select sum(greatest(0, g.amount + coalesce((select sum(e.amount) from public.credit_entries e where e.lot = g.id), 0)))
      from public.credit_entries g
      where g.workspace_id = ws and g.bucket = 'bought' and g.kind = 'grant' and g.expires_at > now()
    ), 0))
$$;

create function public.credit_lock(ws uuid) returns void
    language sql security definer
    set search_path to 'public'
    as $$
  select pg_advisory_xact_lock(hashtextextended('credits:' || ws::text, 0))
$$;

create function public.credit_release(ws uuid, p_key text) returns integer
    language plpgsql security definer
    set search_path to 'public'
    as $$
declare
  r record;
  n int := 0;
begin
  perform public.credit_lock(ws);
  for r in
    select h.* from public.credit_entries h
    where h.workspace_id = ws and h.key = p_key and h.kind = 'hold'
      and not exists (
        select 1 from public.credit_entries x
        where x.workspace_id = ws and x.key = p_key and x.kind = 'release' and x.seq = h.seq and x.bucket = h.bucket and coalesce(x.lot, 0) = coalesce(h.lot, 0)
      )
  loop
    insert into public.credit_entries (workspace_id, key, kind, seq, bucket, period, lot, amount, brand_id, user_id, tool, model, post_id, note)
    values (ws, p_key, 'release', r.seq, r.bucket, r.period, r.lot, -r.amount, r.brand_id, r.user_id, r.tool, r.model, r.post_id, r.note);
    n := n - r.amount;
  end loop;
  return n;
end $$;

create function public.credit_settle(ws uuid, p_key text, p_amount integer, p_period text, p_post uuid default null::uuid) returns integer
    language plpgsql security definer
    set search_path to 'public'
    as $$
declare
  prior bigint;
  h record;
begin
  perform public.credit_lock(ws);
  select -sum(amount) into prior from public.credit_entries where workspace_id = ws and key = p_key and kind = 'charge';
  if prior is not null then return prior; end if;
  select * into h from public.credit_entries where workspace_id = ws and key = p_key and kind = 'hold' order by id limit 1;
  if not found then return 0; end if;
  perform public.credit_release(ws, p_key);
  if coalesce(p_amount, 0) <= 0 then return 0; end if;
  return public.credit_take(ws, p_key, 'charge', 0, p_amount, p_period, true, h.brand_id, h.user_id, h.tool, h.model, coalesce(p_post, h.post_id), h.note);
end $$;

create function public.credit_stale_holds(age interval, n integer default 200) returns table(workspace_id uuid, key text)
    language sql stable security definer
    set search_path to 'public'
    as $$
  select distinct h.workspace_id, h.key
  from public.credit_entries h
  where h.kind = 'hold' and h.created_at < now() - age and h.created_at > now() - interval '30 days'
    and not exists (select 1 from public.credit_entries x where x.workspace_id = h.workspace_id and x.key = h.key and x.kind = 'charge')
    and not exists (
      select 1 from public.credit_entries x
      where x.workspace_id = h.workspace_id and x.key = h.key and x.kind = 'release' and x.seq = h.seq and x.bucket = h.bucket and coalesce(x.lot, 0) = coalesce(h.lot, 0)
    )
  limit n
$$;

create function public.credit_take(ws uuid, p_key text, p_kind text, p_seq integer, p_amount integer, p_period text, p_partial boolean, p_brand uuid default null::uuid, p_user uuid default null::uuid, p_tool text default null::text, p_model text default null::text, p_post uuid default null::uuid, p_note text default null::text) returns integer
    language plpgsql security definer
    set search_path to 'public'
    as $$
declare
  prior bigint;
  lim int;
  used bigint;
  want int := p_amount;
  plan_left bigint;
  lots_left bigint := 0;
  got int := 0;
  part int;
  r record;
begin
  if p_kind not in ('hold', 'charge') then raise exception 'kind must be hold or charge'; end if;
  if p_amount is null or p_amount < 0 then raise exception 'amount must be 0 or more'; end if;
  perform public.credit_lock(ws);
  select -sum(amount) into prior from public.credit_entries where workspace_id = ws and key = p_key and kind = p_kind and seq = p_seq;
  if prior is not null then return prior; end if;
  if want = 0 then return 0; end if;

  if p_brand is not null then
    select credit_limit into lim from public.brands where id = p_brand and workspace_id = ws;
    if lim is not null then
      select coalesce(-sum(amount), 0) into used from public.credit_entries
      where workspace_id = ws and brand_id = p_brand and period = p_period and kind <> 'grant';
      if used + want > lim then
        if not p_partial then raise exception 'brand_limit' using detail = greatest(lim - used, 0)::text; end if;
        want := greatest(lim - used, 0)::int;
      end if;
    end if;
  end if;

  select coalesce(sum(amount), 0) into plan_left from public.credit_entries where workspace_id = ws and bucket = 'plan' and period = p_period;
  plan_left := greatest(plan_left, 0);
  select coalesce(sum(greatest(0, g.amount + coalesce((select sum(e.amount) from public.credit_entries e where e.lot = g.id), 0))), 0) into lots_left
  from public.credit_entries g
  where g.workspace_id = ws and g.bucket = 'bought' and g.kind = 'grant' and g.expires_at > now();
  if plan_left + lots_left < want then
    if not p_partial then raise exception 'out_of_credits' using detail = (plan_left + lots_left)::text; end if;
    want := (plan_left + lots_left)::int;
  end if;

  part := least(plan_left, want)::int;
  if part > 0 then
    insert into public.credit_entries (workspace_id, key, kind, seq, bucket, period, amount, brand_id, user_id, tool, model, post_id, note)
    values (ws, p_key, p_kind, p_seq, 'plan', p_period, -part, p_brand, p_user, p_tool, p_model, p_post, p_note);
    got := part;
  end if;
  for r in
    select g.id, g.amount + coalesce((select sum(e.amount) from public.credit_entries e where e.lot = g.id), 0) as left_now
    from public.credit_entries g
    where g.workspace_id = ws and g.bucket = 'bought' and g.kind = 'grant' and g.expires_at > now()
    order by g.expires_at, g.id
  loop
    exit when got >= want;
    if r.left_now > 0 then
      part := least(r.left_now, want - got)::int;
      insert into public.credit_entries (workspace_id, key, kind, seq, bucket, period, lot, amount, brand_id, user_id, tool, model, post_id, note)
      values (ws, p_key, p_kind, p_seq, 'bought', p_period, r.id, -part, p_brand, p_user, p_tool, p_model, p_post, p_note);
      got := got + part;
    end if;
  end loop;
  return got;
end $$;

create function public.end_turn(job_name text, worker text) returns void
    language sql security definer
    set search_path to 'public'
    as $$
  update public.upkeep_runs set busy_until = null where name = job_name and ran_by = worker
$$;

create function public.hook_mfa_verification_attempt(event jsonb) returns jsonb
    language plpgsql security definer
    set search_path to ''
    as $$
begin
  return public.auth_attempt_decision((event ->> 'user_id')::uuid, 'mfa', coalesce((event ->> 'valid')::boolean, false));
end $$;

create function public.hook_password_verification_attempt(event jsonb) returns jsonb
    language plpgsql security definer
    set search_path to ''
    as $$
begin
  return public.auth_attempt_decision((event ->> 'user_id')::uuid, 'password', coalesce((event ->> 'valid')::boolean, false));
end $$;

create function public.is_member(ws uuid) returns boolean
    language sql stable security definer
    set search_path to 'public'
    as $$
  select exists (select 1 from public.members where workspace_id = ws and user_id = auth.uid())
$$;

create function public.keep_locks(ids bigint[], worker text) returns void
    language sql security definer
    set search_path to 'public'
    as $$
  update public.jobs set locked_at = now() where id = any(ids) and locked_by = worker and done_at is null and locked_at is not null
$$;

create function public.last_seen(p_user uuid) returns timestamp with time zone
    language sql stable security definer
    set search_path to ''
    as $$
  select max(coalesce(s.refreshed_at::timestamptz, s.updated_at, s.created_at)) from auth.sessions s where s.user_id = p_user;
$$;

create function public.link_open(p_code text, p_human boolean) returns text
    language sql security definer
    set search_path to 'public'
    as $$
  update public.links set clicks = clicks + p_human::int where code = p_code returning url
$$;

create function public.mark_notifications_seen(p_user uuid, p_workspace uuid, p_at timestamp with time zone) returns void
    language sql security definer
    set search_path to 'public'
    as $$
  insert into public.notification_seen (user_id, workspace_id, seen_at) values (p_user, p_workspace, p_at)
  on conflict (user_id, workspace_id) do update set seen_at = greatest(public.notification_seen.seen_at, excluded.seen_at)
$$;

create function public.prune_agent_chats(before timestamp with time zone) returns integer
    language sql security definer
    set search_path to 'public'
    as $$
  with gone as (
    delete from public.agent_chats c
    where c.created_at < before
      and not exists (select 1 from public.agent_messages m where m.chat_id = c.id and m.created_at >= before)
    returning 1
  )
  select count(*)::int from gone
$$;

create function public.prune_limits() returns void
    language sql security definer
    set search_path to 'public'
    as $$
  delete from public.rate_counts where window_start < now() - interval '2 days';
  delete from public.oauth_clients c
  where c.created_at < now() - interval '7 days'
    and not exists (select 1 from public.oauth_grants g where g.client_id = c.id)
    and not exists (select 1 from public.oauth_codes k where k.client_id = c.id and k.expires_at > now());
  delete from public.oauth_codes where expires_at < now() - interval '1 day';
$$;

create function public.queue_report(report uuid, seen text, period text, due timestamp with time zone) returns boolean
    language plpgsql security definer
    set search_path to 'public'
    as $$
begin
  update public.reports set queued_period = period where id = report and queued_period is not distinct from seen;
  if not found then
    return false;
  end if;
  insert into public.jobs (kind, payload) values ('report', jsonb_build_object('reportId', report, 'period', period, 'at', due));
  return true;
end
$$;

create function public.record_error(fp text, msg text, trace text, at_route text, at_machine text, mail boolean) returns boolean
    language plpgsql security definer
    set search_path to 'public'
    as $$
begin
  insert into public.app_errors as e (fingerprint, message, stack, route, machine)
  values (fp, msg, trace, at_route, at_machine)
  on conflict (fingerprint) do update set
    count = e.count + 1,
    last_seen = now(),
    message = excluded.message,
    stack = excluded.stack,
    route = excluded.route,
    machine = excluded.machine;
  if not mail then
    return false;
  end if;
  update public.app_errors set emailed_at = now()
  where fingerprint = fp and (emailed_at is null or emailed_at < now() - interval '1 hour');
  return found;
end
$$;

create function public.release_backup_code(p_user uuid, p_attempt uuid) returns void
    language sql security definer
    set search_path to 'public'
    as $$
  update public.mfa_backup_codes set used_at = null, used_by = null where user_id = p_user and used_by = p_attempt;
$$;

create function public.replace_backup_codes(p_user uuid, p_hashes text[]) returns void
    language plpgsql security definer
    set search_path to 'public'
    as $$
begin
  if coalesce(array_length(p_hashes, 1), 0) not between 1 and 20 then
    raise exception 'between 1 and 20 backup codes';
  end if;
  delete from public.mfa_backup_codes where user_id = p_user;
  insert into public.mfa_backup_codes (user_id, code_hash) select p_user, h from unnest(p_hashes) as h;
end $$;

create function public.revoke_user_sessions(p_user uuid) returns integer
    language plpgsql security definer
    set search_path to 'public', 'auth'
    as $$
declare
  n int;
begin
  delete from auth.refresh_tokens where user_id = p_user::text;
  delete from auth.sessions where user_id = p_user;
  get diagnostics n = row_count;
  return n;
end;
$$;

create function public.sees_brand(ws uuid, brand uuid) returns boolean
    language sql stable security definer
    set search_path to 'public'
    as $$
  select exists (
    select 1 from public.members
    where workspace_id = ws and user_id = auth.uid() and (brand_ids is null or brand = any (brand_ids))
  )
$$;

create function public.stamp_channel_reconnect() returns trigger
    language plpgsql
    as $$
begin
  if new.status <> 'reconnect' then new.reconnect_at := null;
  elsif tg_op = 'INSERT' then new.reconnect_at := coalesce(new.reconnect_at, now());
  elsif old.status is distinct from 'reconnect' then new.reconnect_at := now();
  else new.reconnect_at := coalesce(new.reconnect_at, old.reconnect_at, now());
  end if;
  return new;
end $$;

create function public.stamp_target_failed() returns trigger
    language plpgsql
    as $$
begin
  if new.status <> 'failed' then new.failed_at := null;
  elsif tg_op = 'INSERT' then new.failed_at := coalesce(new.failed_at, now());
  elsif old.status is distinct from 'failed' then new.failed_at := now();
  else new.failed_at := coalesce(new.failed_at, old.failed_at, now());
  end if;
  return new;
end $$;

create function public.take_rate(p_bucket text, p_window_s integer, p_max integer, p_n integer default 1) returns integer
    language plpgsql security definer
    set search_path to 'public'
    as $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_s) * p_window_s);
  c int;
begin
  insert into public.rate_counts as r (bucket, window_start, count)
  values (p_bucket, w, greatest(p_n, 1))
  on conflict (bucket, window_start) do update set count = r.count + excluded.count
  returning r.count into c;
  if c <= p_max then
    return 0;
  end if;
  return greatest(1, ceil(extract(epoch from (w + make_interval(secs => p_window_s) - now())))::int);
end $$;

create function public.take_turn(job_name text, every_s integer, lease_s integer, worker text) returns boolean
    language sql security definer
    set search_path to 'public'
    as $$
  with won as (
    insert into public.upkeep_runs as u (name, ran_at, ran_by, busy_until)
    values (job_name, now(), worker, now() + make_interval(secs => lease_s))
    on conflict (name) do update set ran_at = now(), ran_by = excluded.ran_by, busy_until = excluded.busy_until
    where u.ran_at <= now() - make_interval(secs => every_s) and (u.busy_until is null or u.busy_until < now())
    returning 1
  )
  select exists (select 1 from won)
$$;

create function public.use_backup_code(p_user uuid, p_hash text, p_attempt uuid) returns boolean
    language plpgsql security definer
    set search_path to 'public'
    as $$
declare n int;
begin
  update public.mfa_backup_codes set used_at = now(), used_by = p_attempt
  where user_id = p_user and code_hash = p_hash and used_at is null;
  get diagnostics n = row_count;
  if n > 0 then
    return true;
  end if;
  return exists (select 1 from public.mfa_backup_codes where user_id = p_user and code_hash = p_hash and used_by = p_attempt);
end $$;

-- ─────────────── triggers ───────────────

create trigger audit_events_guard before delete or update on public.audit_events for each row execute function public.audit_events_guard();
create trigger channel_lost_track after insert or update of status on public.channels for each row execute function public.channel_lost_track();
create trigger stamp_channel_reconnect before insert or update of status, reconnect_at on public.channels for each row execute function public.stamp_channel_reconnect();
create trigger stamp_target_failed before insert or update of status, failed_at on public.post_targets for each row execute function public.stamp_target_failed();

-- ─────────────── who sees which rows ───────────────

alter table public.agent_chats enable row level security;
create policy read_chats on public.agent_chats for select to authenticated using ((user_id = auth.uid()));
alter table public.agent_messages enable row level security;
create policy read_messages on public.agent_messages for select to authenticated using ((exists ( select 1
   from public.agent_chats c
  where ((c.id = agent_messages.chat_id) and (c.user_id = auth.uid())))));
alter table public.alerts enable row level security;
alter table public.api_keys enable row level security;
alter table public.app_errors enable row level security;
alter table public.audit_events enable row level security;
alter table public.auth_failures enable row level security;
alter table public.brands enable row level security;
create policy read_brands on public.brands for select to authenticated using (public.sees_brand(workspace_id, id));
alter table public.campaigns enable row level security;
create policy read_campaigns on public.campaigns for select to authenticated using (public.sees_brand(workspace_id, brand_id));
alter table public.channel_groups enable row level security;
create policy read_channel_groups on public.channel_groups for select to authenticated using (public.sees_brand(workspace_id, brand_id));
alter table public.channel_lost enable row level security;
create policy read_channel_lost on public.channel_lost for select to authenticated using (public.is_member(workspace_id));
alter table public.channel_secrets enable row level security;
alter table public.channels enable row level security;
create policy read_channels on public.channels for select to authenticated using (public.sees_brand(workspace_id, brand_id));
alter table public.credit_entries enable row level security;
alter table public.data_exports enable row level security;
alter table public.evergreen enable row level security;
create policy read_evergreen on public.evergreen for select to authenticated using ((exists ( select 1
   from public.posts p
  where ((p.id = evergreen.post_id) and public.sees_brand(p.workspace_id, p.brand_id)))));
alter table public.feeds enable row level security;
create policy read_feeds on public.feeds for select to authenticated using (public.sees_brand(workspace_id, brand_id));
alter table public.generations enable row level security;
create policy read_generations on public.generations for select to authenticated using (public.is_member(workspace_id));
alter table public.inbox_items enable row level security;
create policy read_inbox_items on public.inbox_items for select to authenticated using ((exists ( select 1
   from public.channels c
  where ((c.id = inbox_items.channel_id) and public.sees_brand(c.workspace_id, c.brand_id)))));
alter table public.inbox_state enable row level security;
alter table public.invites enable row level security;
alter table public.jobs enable row level security;
alter table public.links enable row level security;
create policy read_links on public.links for select to authenticated using (public.is_member(workspace_id));
alter table public.login_devices enable row level security;
alter table public.media enable row level security;
create policy read_media on public.media for select to authenticated using ((public.sees_brand(workspace_id, brand_id) or (created_by = auth.uid())));
alter table public.members enable row level security;
create policy read_members on public.members for select to authenticated using (public.is_member(workspace_id));
alter table public.metrics enable row level security;
create policy read_metrics on public.metrics for select to authenticated using ((exists ( select 1
   from public.channels c
  where ((c.id = metrics.channel_id) and public.sees_brand(c.workspace_id, c.brand_id)))));
alter table public.mfa_backup_codes enable row level security;
alter table public.notification_seen enable row level security;
create policy own_seen_insert on public.notification_seen for insert to authenticated with check (((user_id = auth.uid()) and public.is_member(workspace_id)));
create policy own_seen_read on public.notification_seen for select to authenticated using (((user_id = auth.uid()) and public.is_member(workspace_id)));
create policy own_seen_update on public.notification_seen for update to authenticated using (((user_id = auth.uid()) and public.is_member(workspace_id))) with check (((user_id = auth.uid()) and public.is_member(workspace_id)));
alter table public.nurture_log enable row level security;
alter table public.oauth_clients enable row level security;
alter table public.oauth_codes enable row level security;
alter table public.oauth_grants enable row level security;
alter table public.oauth_states enable row level security;
alter table public.oauth_tokens enable row level security;
alter table public.policy_acceptances enable row level security;
alter table public.post_comments enable row level security;
create policy read_post_comments on public.post_comments for select to authenticated using ((exists ( select 1
   from public.posts p
  where ((p.id = post_comments.post_id) and public.sees_brand(p.workspace_id, p.brand_id)))));
alter table public.post_metrics enable row level security;
create policy read_post_metrics on public.post_metrics for select to authenticated using ((exists ( select 1
   from public.channels c
  where ((c.id = post_metrics.channel_id) and public.sees_brand(c.workspace_id, c.brand_id)))));
alter table public.post_targets enable row level security;
create policy read_targets on public.post_targets for select to authenticated using ((exists ( select 1
   from public.posts p
  where ((p.id = post_targets.post_id) and public.sees_brand(p.workspace_id, p.brand_id)))));
alter table public.posts enable row level security;
create policy read_posts on public.posts for select to authenticated using (public.sees_brand(workspace_id, brand_id));
alter table public.rate_counts enable row level security;
alter table public.reports enable row level security;
create policy read_reports on public.reports for select to authenticated using (public.sees_brand(workspace_id, brand_id));
alter table public.review_links enable row level security;
alter table public.runner_beats enable row level security;
alter table public.signatures enable row level security;
create policy read_signatures on public.signatures for select to authenticated using ((public.sees_brand(workspace_id, brand_id) or ((brand_id is null) and public.is_member(workspace_id))));
alter table public.snippets enable row level security;
create policy read_snippets on public.snippets for select to authenticated using (public.is_member(workspace_id));
alter table public.subprocessor_notice_sends enable row level security;
alter table public.subprocessor_notices enable row level security;
alter table public.subprocessor_subscribers enable row level security;
alter table public.upkeep_runs enable row level security;
alter table public.webhook_deliveries enable row level security;
alter table public.webhooks enable row level security;
alter table public.workspaces enable row level security;
create policy read_ws on public.workspaces for select to authenticated using (public.is_member(id));

-- ─────────────── grants ───────────────

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

revoke all on function public.attach_generation(g uuid) from public;
grant all on function public.attach_generation(g uuid) to service_role;
revoke all on function public.auth_attempt_decision(p_user uuid, p_kind text, p_valid boolean) from public;
grant all on function public.auth_attempt_decision(p_user uuid, p_kind text, p_valid boolean) to supabase_auth_admin;
grant all on table public.jobs to service_role;
revoke all on function public.claim_export_jobs(worker text, n integer) from public;
grant all on function public.claim_export_jobs(worker text, n integer) to service_role;
revoke all on function public.claim_generations(worker text, n integer) from public;
grant all on function public.claim_generations(worker text, n integer) to service_role;
revoke all on function public.claim_inbox_jobs(worker text, n integer) from public;
grant all on function public.claim_inbox_jobs(worker text, n integer) to service_role;
revoke all on function public.claim_jobs(worker text, n integer) from public;
grant all on function public.claim_jobs(worker text, n integer) to service_role;
grant all on table public.webhook_deliveries to service_role;
revoke all on function public.claim_webhook_deliveries(worker text, n integer) from public;
grant all on function public.claim_webhook_deliveries(worker text, n integer) to service_role;
revoke all on function public.credit_brand_used(ws uuid, p_period text) from public;
grant all on function public.credit_brand_used(ws uuid, p_period text) to service_role;
revoke all on function public.credit_grant(ws uuid, p_key text, p_bucket text, p_period text, p_amount integer, p_expires timestamp with time zone, p_note text) from public;
grant all on function public.credit_grant(ws uuid, p_key text, p_bucket text, p_period text, p_amount integer, p_expires timestamp with time zone, p_note text) to service_role;
revoke all on function public.credit_left(ws uuid, p_period text) from public;
grant all on function public.credit_left(ws uuid, p_period text) to service_role;
revoke all on function public.credit_lock(ws uuid) from public;
grant all on function public.credit_lock(ws uuid) to service_role;
revoke all on function public.credit_release(ws uuid, p_key text) from public;
grant all on function public.credit_release(ws uuid, p_key text) to service_role;
revoke all on function public.credit_settle(ws uuid, p_key text, p_amount integer, p_period text, p_post uuid) from public;
grant all on function public.credit_settle(ws uuid, p_key text, p_amount integer, p_period text, p_post uuid) to service_role;
revoke all on function public.credit_stale_holds(age interval, n integer) from public;
grant all on function public.credit_stale_holds(age interval, n integer) to service_role;
revoke all on function public.credit_take(ws uuid, p_key text, p_kind text, p_seq integer, p_amount integer, p_period text, p_partial boolean, p_brand uuid, p_user uuid, p_tool text, p_model text, p_post uuid, p_note text) from public;
grant all on function public.credit_take(ws uuid, p_key text, p_kind text, p_seq integer, p_amount integer, p_period text, p_partial boolean, p_brand uuid, p_user uuid, p_tool text, p_model text, p_post uuid, p_note text) to service_role;
revoke all on function public.end_turn(job_name text, worker text) from public;
grant all on function public.end_turn(job_name text, worker text) to service_role;
revoke all on function public.hook_mfa_verification_attempt(event jsonb) from public;
grant all on function public.hook_mfa_verification_attempt(event jsonb) to supabase_auth_admin;
revoke all on function public.hook_password_verification_attempt(event jsonb) from public;
grant all on function public.hook_password_verification_attempt(event jsonb) to supabase_auth_admin;
grant all on function public.is_member(ws uuid) to authenticated;
grant all on function public.is_member(ws uuid) to service_role;
revoke all on function public.keep_locks(ids bigint[], worker text) from public;
grant all on function public.keep_locks(ids bigint[], worker text) to service_role;
revoke all on function public.last_seen(p_user uuid) from public;
grant all on function public.last_seen(p_user uuid) to service_role;
revoke all on function public.link_open(p_code text, p_human boolean) from public;
grant all on function public.link_open(p_code text, p_human boolean) to service_role;
revoke all on function public.mark_notifications_seen(p_user uuid, p_workspace uuid, p_at timestamp with time zone) from public;
grant all on function public.mark_notifications_seen(p_user uuid, p_workspace uuid, p_at timestamp with time zone) to service_role;
revoke all on function public.prune_agent_chats(before timestamp with time zone) from public;
grant all on function public.prune_agent_chats(before timestamp with time zone) to service_role;
revoke all on function public.prune_limits() from public;
grant all on function public.prune_limits() to service_role;
revoke all on function public.queue_report(report uuid, seen text, period text, due timestamp with time zone) from public;
grant all on function public.queue_report(report uuid, seen text, period text, due timestamp with time zone) to service_role;
revoke all on function public.record_error(fp text, msg text, trace text, at_route text, at_machine text, mail boolean) from public;
grant all on function public.record_error(fp text, msg text, trace text, at_route text, at_machine text, mail boolean) to service_role;
revoke all on function public.release_backup_code(p_user uuid, p_attempt uuid) from public;
grant all on function public.release_backup_code(p_user uuid, p_attempt uuid) to service_role;
revoke all on function public.replace_backup_codes(p_user uuid, p_hashes text[]) from public;
grant all on function public.replace_backup_codes(p_user uuid, p_hashes text[]) to service_role;
revoke all on function public.revoke_user_sessions(p_user uuid) from public;
grant all on function public.revoke_user_sessions(p_user uuid) to service_role;
revoke all on function public.sees_brand(ws uuid, brand uuid) from public;
grant all on function public.sees_brand(ws uuid, brand uuid) to authenticated;
grant all on function public.sees_brand(ws uuid, brand uuid) to service_role;
revoke all on function public.take_rate(p_bucket text, p_window_s integer, p_max integer, p_n integer) from public;
grant all on function public.take_rate(p_bucket text, p_window_s integer, p_max integer, p_n integer) to service_role;
revoke all on function public.take_turn(job_name text, every_s integer, lease_s integer, worker text) from public;
grant all on function public.take_turn(job_name text, every_s integer, lease_s integer, worker text) to service_role;
revoke all on function public.use_backup_code(p_user uuid, p_hash text, p_attempt uuid) from public;
grant all on function public.use_backup_code(p_user uuid, p_hash text, p_attempt uuid) to service_role;
grant all on table public.agent_chats to service_role;
grant all on table public.agent_messages to service_role;
grant all on sequence public.agent_messages_id_seq to service_role;
grant all on table public.alerts to service_role;
grant all on sequence public.alerts_id_seq to service_role;
grant all on table public.api_keys to service_role;
grant all on table public.app_errors to service_role;
grant select,insert,delete on table public.audit_events to service_role;
grant usage on sequence public.audit_events_id_seq to service_role;
grant select,insert,delete on table public.auth_failures to supabase_auth_admin;
grant all on table public.brands to service_role;
grant all on table public.campaigns to service_role;
grant select on table public.channel_lost to authenticated;
grant all on table public.channel_lost to service_role;
grant all on table public.channel_secrets to service_role;
grant all on table public.channels to service_role;
grant all on table public.credit_entries to service_role;
grant all on table public.data_exports to service_role;
grant all on table public.evergreen to service_role;
grant all on table public.feeds to service_role;
grant all on table public.inbox_items to service_role;
grant all on table public.inbox_state to service_role;
grant all on table public.invites to service_role;
grant all on sequence public.jobs_id_seq to service_role;
grant all on table public.links to service_role;
grant all on table public.login_devices to service_role;
grant all on table public.media to service_role;
grant all on table public.members to service_role;
grant all on table public.metrics to service_role;
grant select,insert,delete,update on table public.mfa_backup_codes to service_role;
grant select,insert,update on table public.notification_seen to authenticated;
grant all on table public.notification_seen to service_role;
grant all on table public.oauth_clients to service_role;
grant all on table public.oauth_codes to service_role;
grant all on table public.oauth_grants to service_role;
grant all on table public.oauth_states to service_role;
grant all on table public.oauth_tokens to service_role;
grant all on table public.policy_acceptances to service_role;
grant all on table public.post_comments to service_role;
grant all on sequence public.post_comments_id_seq to service_role;
grant all on table public.post_metrics to service_role;
grant all on table public.post_targets to service_role;
grant all on table public.posts to service_role;
grant all on table public.rate_counts to service_role;
grant all on table public.reports to service_role;
grant all on table public.review_links to service_role;
grant all on table public.runner_beats to service_role;
grant all on table public.signatures to service_role;
grant all on table public.snippets to service_role;
grant all on table public.subprocessor_notice_sends to service_role;
grant all on table public.subprocessor_notices to service_role;
grant all on table public.subprocessor_subscribers to service_role;
grant all on table public.upkeep_runs to service_role;
grant all on sequence public.webhook_deliveries_id_seq to service_role;
grant all on table public.webhooks to service_role;
grant all on table public.workspaces to service_role;

-- ─────────────── storage ───────────────

-- media: pictures and videos for posts, up to 250 MB. exports: people's own data exports.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', false, 262144000, '{image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime}'),
  ('exports', 'exports', false, 21474836480, '{application/zip}')
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

notify pgrst, 'reload schema';
