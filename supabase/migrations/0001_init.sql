create extension if not exists pgcrypto;

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  created_at timestamptz default now()
);
create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users on delete cascade,
  created_at timestamptz default now()
);
create table workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null default 'owner' check(role in ('owner','admin','member')),
  created_at timestamptz default now(),
  unique(workspace_id,user_id)
);
create table projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  brief text not null,
  status text not null default 'queued',
  selected_skills jsonb default '[]',
  execution_plan jsonb default '[]',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create table tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects on delete cascade,
  title text not null,
  status text default 'queued',
  skill_id text,
  details jsonb default '{}',
  created_at timestamptz default now()
);
create table skills (
  id text primary key,
  name text not null,
  description text,
  role text,
  instructions text,
  input_schema jsonb,
  output_schema jsonb,
  qc_rules jsonb,
  version int default 1,
  active boolean default true
);
create table skill_versions (
  id uuid primary key default gen_random_uuid(),
  skill_id text references skills on delete cascade,
  version int not null,
  snapshot jsonb not null,
  created_at timestamptz default now()
);
create table conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces on delete cascade,
  project_id uuid references projects on delete cascade,
  title text,
  created_at timestamptz default now()
);
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations on delete cascade,
  role text not null,
  content text not null,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);
create table artifacts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  project_id uuid not null references projects on delete cascade,
  skill_id text,
  title text not null,
  type text not null,
  content text not null,
  version int default 1,
  created_at timestamptz default now()
);
create table knowledge_files (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  user_id uuid references auth.users on delete cascade,
  file_path text not null,
  file_name text not null,
  mime_type text,
  status text default 'uploaded',
  created_at timestamptz default now()
);
create table usage_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  user_id uuid references auth.users on delete cascade,
  event_type text not null,
  project_id uuid references projects on delete set null,
  tokens int,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);
create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid unique references workspaces on delete cascade,
  plan text not null default 'free' check(plan in ('free','pro','agency')),
  status text default 'active',
  created_at timestamptz default now()
);

create index projects_workspace_created_idx on projects(workspace_id,created_at desc);
create index artifacts_project_idx on artifacts(project_id,created_at desc);
create index usage_workspace_created_idx on usage_logs(workspace_id,created_at desc);
create index usage_user_created_idx on usage_logs(user_id,created_at desc);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare new_workspace uuid;
begin
  insert into public.profiles(id,email,full_name) values(new.id,new.email,new.raw_user_meta_data->>'full_name');
  insert into public.workspaces(name,owner_id) values(coalesce(new.raw_user_meta_data->>'full_name','My') || ' Workspace',new.id) returning id into new_workspace;
  insert into public.workspace_members(workspace_id,user_id,role) values(new_workspace,new.id,'owner');
  insert into public.subscriptions(workspace_id,plan) values(new_workspace,'free');
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

alter table profiles enable row level security;
alter table workspaces enable row level security;
alter table workspace_members enable row level security;
alter table projects enable row level security;
alter table tasks enable row level security;
alter table skills enable row level security;
alter table skill_versions enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table artifacts enable row level security;
alter table knowledge_files enable row level security;
alter table usage_logs enable row level security;
alter table subscriptions enable row level security;

create policy "own profile select" on profiles for select using(id=auth.uid());
create policy "own profile update" on profiles for update using(id=auth.uid());
create policy "workspace members can view workspace" on workspaces for select using(exists(select 1 from workspace_members wm where wm.workspace_id=id and wm.user_id=auth.uid()));
create policy "workspace owner can update" on workspaces for update using(owner_id=auth.uid());
create policy "members view memberships" on workspace_members for select using(exists(select 1 from workspace_members x where x.workspace_id=workspace_id and x.user_id=auth.uid()));
create policy "members view projects" on projects for select using(exists(select 1 from workspace_members wm where wm.workspace_id=projects.workspace_id and wm.user_id=auth.uid()));
create policy "members insert projects" on projects for insert with check(exists(select 1 from workspace_members wm where wm.workspace_id=projects.workspace_id and wm.user_id=auth.uid()));
create policy "members update projects" on projects for update using(exists(select 1 from workspace_members wm where wm.workspace_id=projects.workspace_id and wm.user_id=auth.uid()));
create policy "members delete projects" on projects for delete using(exists(select 1 from workspace_members wm where wm.workspace_id=projects.workspace_id and wm.user_id=auth.uid()));
create policy "members manage tasks" on tasks for all using(exists(select 1 from projects p join workspace_members wm on wm.workspace_id=p.workspace_id where p.id=tasks.project_id and wm.user_id=auth.uid())) with check(exists(select 1 from projects p join workspace_members wm on wm.workspace_id=p.workspace_id where p.id=tasks.project_id and wm.user_id=auth.uid()));
create policy "skills readable" on skills for select using(active=true);
create policy "versions readable" on skill_versions for select using(exists(select 1 from skills s where s.id=skill_id and s.active=true));
create policy "members manage conversations" on conversations for all using(exists(select 1 from workspace_members wm where wm.workspace_id=conversations.workspace_id and wm.user_id=auth.uid())) with check(exists(select 1 from workspace_members wm where wm.workspace_id=conversations.workspace_id and wm.user_id=auth.uid()));
create policy "members manage messages" on messages for all using(exists(select 1 from conversations c join workspace_members wm on wm.workspace_id=c.workspace_id where c.id=messages.conversation_id and wm.user_id=auth.uid())) with check(exists(select 1 from conversations c join workspace_members wm on wm.workspace_id=c.workspace_id where c.id=messages.conversation_id and wm.user_id=auth.uid()));
create policy "members manage artifacts" on artifacts for all using(exists(select 1 from workspace_members wm where wm.workspace_id=artifacts.workspace_id and wm.user_id=auth.uid())) with check(exists(select 1 from workspace_members wm where wm.workspace_id=artifacts.workspace_id and wm.user_id=auth.uid()));
create policy "users manage own knowledge files" on knowledge_files for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "members view usage" on usage_logs for select using(exists(select 1 from workspace_members wm where wm.workspace_id=usage_logs.workspace_id and wm.user_id=auth.uid()));
create policy "members insert usage" on usage_logs for insert with check(exists(select 1 from workspace_members wm where wm.workspace_id=usage_logs.workspace_id and wm.user_id=auth.uid()));
create policy "members view subscription" on subscriptions for select using(exists(select 1 from workspace_members wm where wm.workspace_id=subscriptions.workspace_id and wm.user_id=auth.uid()));
