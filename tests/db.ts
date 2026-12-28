// What Supabase has before our migration runs, for tests on a plain Postgres, and the migration itself.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SUPABASE = `
create extension if not exists pgcrypto;
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role supabase_auth_admin nologin;
create schema auth;
create schema storage;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, created_at timestamptz default now(), last_sign_in_at timestamptz, encrypted_password text);
create table auth.sessions (id uuid primary key, user_id uuid, created_at timestamptz, updated_at timestamptz, refreshed_at timestamp, not_after timestamptz);
create function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $f$;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
`;

const DIR = join(import.meta.dirname, "../supabase/migrations");
export const SCHEMA = SUPABASE + readdirSync(DIR).filter((f) => f.endsWith(".sql")).sort().map((f) => readFileSync(join(DIR, f), "utf8")).join("\n");
