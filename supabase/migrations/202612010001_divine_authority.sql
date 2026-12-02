-- Black Dragon / Divine Authority v0.5.2
-- Apply to a development Supabase project first. No production credentials.
begin;

create table public.bd_master (
  user_id uuid primary key references auth.users(id) on delete cascade,
  singleton boolean not null default true unique check (singleton)
);
create table public.bd_tables (
  id text primary key,
  name text not null
);
insert into public.bd_tables(id,name) values
 ('mesa-01','Mesa 01'),('mesa-02','Mesa 02'),('mesa-03','Mesa 03');

create table public.bd_members (
  id uuid primary key default gen_random_uuid(),
  table_id text not null references public.bd_tables(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  alias text not null check (char_length(btrim(alias)) between 1 and 40),
  unique(table_id,user_id)
);
create unique index bd_members_alias on public.bd_members(table_id,lower(btrim(alias)));
create index bd_members_user on public.bd_members(user_id);

create table public.bd_sheets (
  member_id uuid primary key references public.bd_members(id) on delete cascade,
  name text not null default '' check (char_length(name)<=80),
  race text not null default '' check (char_length(race)<=100),
  origin text not null default '' check (char_length(origin)<=100),
  role text not null default '' check (char_length(role)<=100),
  appearance text not null default '' check (char_length(appearance)<=500),
  story text not null default '' check (char_length(story)<=4000)
);
create table public.bd_rewards (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.bd_members(id) on delete cascade,
  issued_by uuid not null default auth.uid() references auth.users(id),
  request_id uuid not null,
  kind text not null check(kind in ('key','points','item','title','skill','message')),
  name text not null check(char_length(btrim(name)) between 1 and 100),
  note text not null default '' check(char_length(note)<=1000),
  qty integer not null default 1 check(qty between 1 and 1000),
  created_at timestamptz not null default now(),
  check(kind in ('points','item') or qty=1),
  unique(issued_by,request_id),
  unique(id,member_id)
);
create unique index bd_one_matrix_key on public.bd_rewards(member_id) where kind='key';
create index bd_reward_member_date on public.bd_rewards(member_id,created_at desc);
create table public.bd_reward_reads (
  reward_id uuid not null,
  member_id uuid not null,
  read_at timestamptz not null default now(),
  primary key(reward_id,member_id),
  foreign key(reward_id,member_id) references public.bd_rewards(id,member_id) on delete cascade
);

create table public.bd_matrix_skills (
  tree text not null check(tree in ('dom','con','poe')),
  skill text not null,
  primary key(tree,skill)
);
insert into public.bd_matrix_skills(tree,skill) values
 ('dom','Presença Opressora'),('dom','Olhar de Comando'),('dom','Punho da Autoridade'),('dom','Vontade Inquebrável'),('dom','Marca do Dominador'),
 ('con','Primeiro Passo'),('con','Espírito de Conquista'),('con','Golpe Determinado'),('con','Não Recuar'),('con','Adversário'),
 ('poe','Palavra Bela'),('poe','Verso Inspirador'),('poe','Metáfora'),('poe','Rima Arcana'),('poe','Último Verso');
create table public.bd_matrix_choices (
  member_id uuid primary key references public.bd_members(id) on delete cascade,
  tree text not null,
  skill text not null,
  awakened_at timestamptz not null default now(),
  foreign key(tree,skill) references public.bd_matrix_skills(tree,skill)
);

-- Exposed tables: explicit grants and row-level security. No player can write roles.
alter table public.bd_master enable row level security;
alter table public.bd_tables enable row level security;
alter table public.bd_members enable row level security;
alter table public.bd_sheets enable row level security;
alter table public.bd_rewards enable row level security;
alter table public.bd_reward_reads enable row level security;
alter table public.bd_matrix_skills enable row level security;
alter table public.bd_matrix_choices enable row level security;

revoke all on public.bd_master,public.bd_tables,public.bd_members,public.bd_sheets,public.bd_rewards,public.bd_reward_reads,public.bd_matrix_skills,public.bd_matrix_choices from public,anon,authenticated;
grant select on public.bd_master,public.bd_tables,public.bd_members,public.bd_sheets,public.bd_rewards,public.bd_reward_reads,public.bd_matrix_skills,public.bd_matrix_choices to authenticated;
grant insert(table_id,user_id,alias) on public.bd_members to authenticated;
grant insert(member_id,name,race,origin,role,appearance,story),update(name,race,origin,role,appearance,story) on public.bd_sheets to authenticated;
grant insert(member_id,request_id,kind,name,note,qty) on public.bd_rewards to authenticated;
grant insert(reward_id,member_id) on public.bd_reward_reads to authenticated;
grant insert(member_id,tree,skill) on public.bd_matrix_choices to authenticated;

-- Master table is a one-account allowlist. Only privileged DB operator provisions it.
create policy bd_master_self on public.bd_master for select to authenticated
 using (user_id=(select auth.uid()));

create policy bd_members_read on public.bd_members for select to authenticated
 using (user_id=(select auth.uid()) or exists(select 1 from public.bd_master where user_id=(select auth.uid())));
create policy bd_members_create_master on public.bd_members for insert to authenticated
 with check (exists(select 1 from public.bd_master where user_id=(select auth.uid())));

create policy bd_tables_read on public.bd_tables for select to authenticated
 using (exists(select 1 from public.bd_members m where m.table_id=bd_tables.id and m.user_id=(select auth.uid()))
        or exists(select 1 from public.bd_master where user_id=(select auth.uid())));

create policy bd_sheets_read on public.bd_sheets for select to authenticated
 using (exists(select 1 from public.bd_members m where m.id=bd_sheets.member_id and m.user_id=(select auth.uid()))
        or exists(select 1 from public.bd_master where user_id=(select auth.uid())));
create policy bd_sheets_insert on public.bd_sheets for insert to authenticated
 with check (exists(select 1 from public.bd_members m where m.id=bd_sheets.member_id and m.user_id=(select auth.uid()))
        or exists(select 1 from public.bd_master where user_id=(select auth.uid())));
create policy bd_sheets_update on public.bd_sheets for update to authenticated
 using (exists(select 1 from public.bd_members m where m.id=bd_sheets.member_id and m.user_id=(select auth.uid()))
        or exists(select 1 from public.bd_master where user_id=(select auth.uid())))
 with check (exists(select 1 from public.bd_members m where m.id=bd_sheets.member_id and m.user_id=(select auth.uid()))
        or exists(select 1 from public.bd_master where user_id=(select auth.uid())));

create policy bd_rewards_read on public.bd_rewards for select to authenticated
 using (exists(select 1 from public.bd_members m where m.id=bd_rewards.member_id and m.user_id=(select auth.uid()))
        or exists(select 1 from public.bd_master where user_id=(select auth.uid())));
create policy bd_rewards_issue_master on public.bd_rewards for insert to authenticated
 with check (issued_by=(select auth.uid()) and exists(select 1 from public.bd_master where user_id=(select auth.uid())));

create policy bd_reads_select on public.bd_reward_reads for select to authenticated
 using (exists(select 1 from public.bd_members m where m.id=bd_reward_reads.member_id and m.user_id=(select auth.uid()))
        or exists(select 1 from public.bd_master where user_id=(select auth.uid())));
create policy bd_reads_insert on public.bd_reward_reads for insert to authenticated
 with check (exists(select 1 from public.bd_members m where m.id=bd_reward_reads.member_id and m.user_id=(select auth.uid())));

create policy bd_skills_select on public.bd_matrix_skills for select to authenticated using (true);
create policy bd_choices_select on public.bd_matrix_choices for select to authenticated
 using (exists(select 1 from public.bd_members m where m.id=bd_matrix_choices.member_id and m.user_id=(select auth.uid()))
        or exists(select 1 from public.bd_master where user_id=(select auth.uid())));
create policy bd_choices_awaken_once on public.bd_matrix_choices for insert to authenticated
 with check (
   exists(select 1 from public.bd_members m where m.id=bd_matrix_choices.member_id and m.user_id=(select auth.uid()))
   and exists(select 1 from public.bd_rewards r where r.member_id=bd_matrix_choices.member_id and r.kind='key')
 );

-- Points are computed from immutable reward rows, never accepted from a player.
-- A future migration will implement spending once official costs are defined.
-- Do not expose service-role credentials or seed the master via the client.
commit;
