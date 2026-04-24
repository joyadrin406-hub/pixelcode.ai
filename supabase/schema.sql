create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null,
  prompt text not null,
  language text not null,
  framework text not null,
  complexity text not null check (complexity in ('simple', 'moderate', 'advanced')),
  status text not null check (status in ('queued', 'planning', 'generating', 'packaging', 'completed', 'failed')),
  status_message text not null default 'queued',
  progress int not null default 0 check (progress >= 0 and progress <= 100),
  zip_url text,
  provider_used text,
  model_used text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists generations_user_created_idx
  on public.generations (user_id, created_at desc);

create table if not exists public.generation_files (
  id uuid primary key default gen_random_uuid(),
  generation_id uuid not null references public.generations(id) on delete cascade,
  file_path text not null,
  content text not null
);

create index if not exists generation_files_generation_id_idx
  on public.generation_files (generation_id);

create table if not exists public.usage_limits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  requests_today int not null default 0,
  last_reset timestamptz not null default now()
);

alter table public.generations
  add column if not exists provider_used text;

alter table public.generations
  add column if not exists model_used text;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_generations_updated_at on public.generations;
create trigger trg_generations_updated_at
before update on public.generations
for each row
execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.generations enable row level security;
alter table public.generation_files enable row level security;
alter table public.usage_limits enable row level security;

drop policy if exists "users can read own profile" on public.profiles;
drop policy if exists "users can update own profile" on public.profiles;
drop policy if exists "users can read own generations" on public.generations;
drop policy if exists "users can insert own generations" on public.generations;
drop policy if exists "users can delete own generations" on public.generations;
drop policy if exists "users can read own generation files" on public.generation_files;
drop policy if exists "users can read own usage limits" on public.usage_limits;

create policy "users can read own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "users can update own profile"
on public.profiles for update
using (auth.uid() = id);

create policy "users can read own generations"
on public.generations for select
using (auth.uid() = user_id);

create policy "users can insert own generations"
on public.generations for insert
with check (auth.uid() = user_id);

create policy "users can delete own generations"
on public.generations for delete
using (auth.uid() = user_id);

create policy "users can read own generation files"
on public.generation_files for select
using (
  exists (
    select 1
    from public.generations g
    where g.id = generation_id and g.user_id = auth.uid()
  )
);

create policy "users can read own usage limits"
on public.usage_limits for select
using (auth.uid() = user_id);
