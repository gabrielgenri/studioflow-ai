create extension if not exists "pgcrypto";

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  company text,
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  name text not null,
  description text default '',
  website_type text default 'Corporativo / SaaS',
  sector text default 'Tecnología',
  status text not null default 'active',
  current_stage int not null default 1,
  progress int not null default 0,
  brief jsonb not null default '{}'::jsonb,
  strategy jsonb not null default '{}'::jsonb,
  sitemap jsonb not null default '[]'::jsonb,
  wireframe jsonb not null default '[]'::jsonb,
  design_system jsonb not null default '{}'::jsonb,
  copywriting jsonb not null default '{}'::jsonb,
  generated_files jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.export_jobs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'queued',
  storage_path text,
  error_message text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.export_jobs enable row level security;

create policy "clients_owner_all" on public.clients
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "projects_owner_all" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "export_jobs_owner_select" on public.export_jobs
  for select using (auth.uid() = user_id);
