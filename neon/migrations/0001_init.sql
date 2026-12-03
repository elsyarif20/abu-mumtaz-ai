create extension if not exists pgcrypto;
create table if not exists profiles (
 id uuid primary key default gen_random_uuid(),
 email text not null unique,
 full_name text not null,
 password_hash text not null,
 created_at timestamptz not null default now()
);
create table if not exists workspaces (
 id uuid primary key default gen_random_uuid(), name text not null,
 owner_id uuid not null references profiles(id) on delete cascade,
 created_at timestamptz not null default now()
);
create table if not exists workspace_members (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references workspaces(id) on delete cascade,
 user_id uuid not null references profiles(id) on delete cascade, role text not null default 'owner',
 created_at timestamptz not null default now(), unique(workspace_id,user_id)
);
create table if not exists projects (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references workspaces(id) on delete cascade,
 user_id uuid not null references profiles(id) on delete cascade, title text not null, brief text not null,
 status text not null default 'queued', selected_skills jsonb default '[]', execution_plan jsonb default '[]',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists artifacts (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references workspaces(id) on delete cascade,
 project_id uuid not null references projects(id) on delete cascade, skill_id text, title text not null,
 type text not null, content text not null, version int default 1, created_at timestamptz not null default now()
);
create table if not exists usage_logs (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references workspaces(id) on delete cascade,
 user_id uuid not null references profiles(id) on delete cascade, event_type text not null,
 project_id uuid references projects(id) on delete set null, tokens int, metadata jsonb default '{}',
 created_at timestamptz not null default now()
);
create table if not exists subscriptions (
 id uuid primary key default gen_random_uuid(), workspace_id uuid unique references workspaces(id) on delete cascade,
 plan text not null default 'free' check(plan in ('free','pro','agency')), status text default 'active',
 created_at timestamptz not null default now()
);
create index if not exists projects_workspace_created_idx on projects(workspace_id,created_at desc);
create index if not exists artifacts_project_idx on artifacts(project_id,created_at desc);
create index if not exists usage_workspace_created_idx on usage_logs(workspace_id,created_at desc);
create index if not exists usage_user_created_idx on usage_logs(user_id,created_at desc);
