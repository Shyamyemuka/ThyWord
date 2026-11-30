-- supabase/schema.sql
-- Run this script once in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New Query)

-- 1. Workers table
create table if not exists public.workers (
  id text primary key,
  name text not null,
  skills text[] not null default '{}',
  experience_years integer not null default 0,
  area text not null,
  availability jsonb not null default '{}'::jsonb,
  pay_amount integer not null default 0,
  pay_unit text not null default 'month',
  phone text not null,
  language_code text not null default 'hi-IN',
  transcript text default '',
  owner_token_hash text not null,
  created_at timestamptz not null default now()
);

-- Index for lookup and ordering
create index if not exists idx_workers_created_at on public.workers(created_at desc);

-- 2. References table
create table if not exists public.references (
  id text primary key,
  worker_id text not null references public.workers(id) on delete cascade,
  audio_url text not null,
  audio_path text not null,
  transcript text default '',
  language_code text not null default 'hi-IN',
  duration_s integer not null default 0,
  months_worked integer,
  employer_locality text,
  reviewer_name text not null default '',
  rating numeric(2,1) not null default 5.0,
  phone_hash text not null,
  created_at timestamptz not null default now(),
  constraint uq_worker_phone_hash unique (worker_id, phone_hash)
);

-- Ensure new columns exist on already-provisioned databases
alter table public.references add column if not exists reviewer_name text not null default '';
alter table public.references add column if not exists rating numeric(2,1) not null default 5.0;

-- Index for fetching references by worker
create index if not exists idx_references_worker_id on public.references(worker_id);

-- 3. Row Level Security (RLS)
-- Enable RLS on both tables with ZERO permissive anon or authenticated policies.
-- Direct client queries using the publishable key are denied by default.
-- Only the locked-down Edge Function (thyword-store) using Supabase's internal admin client can read/write.
alter table public.workers enable row level security;
alter table public.references enable row level security;

-- 4. Storage Bucket for Reference Audio
-- Create the public bucket 'reference-audio' (2 MB limit, allowed audio MIME types)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'reference-audio',
  'reference-audio',
  true,
  2097152, -- 2 MB (2 * 1024 * 1024 bytes)
  array['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav'];

-- Allow public read access to stored reference audio files so audio players can stream them
do $$
begin
  if not exists (
    select 1 from pg_policies 
    where schemaname = 'storage' 
      and tablename = 'objects' 
      and policyname = 'Public read reference audio'
  ) then
    create policy "Public read reference audio"
      on storage.objects for select
      using (bucket_id = 'reference-audio');
  end if;
end $$;

/*
================================================================================
MANUAL BUCKET CREATION (Alternative if your SQL user lacks storage schema permissions):
1. In the Supabase Dashboard, go to 'Storage' -> 'New Bucket'.
2. Bucket name: 'reference-audio'
3. Set 'Public bucket': ON (Checked)
4. Restrict file size: 2 MB
5. Allowed MIME types: audio/webm, audio/mp4, audio/mpeg, audio/ogg, audio/wav
6. Click 'Save'.
================================================================================
*/
