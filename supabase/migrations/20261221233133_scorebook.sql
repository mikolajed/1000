-- All application functions run as the caller. No service-role runtime is used.
create table public.app_admin (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete restrict
);
create table public.players (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 40),
  archived_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.games (
  id uuid primary key default gen_random_uuid(),
  name text not null default '' check (char_length(name) <= 80),
  status text not null default 'in_progress' check (status in ('in_progress','completed','archived')),
  target_score integer not null default 1000 check (target_score > 0),
  revision integer not null default 0 check (revision >= 0),
  create_request_id uuid not null unique,
  last_request_id uuid,
  created_at timestamptz not null default now(),
  created_txid bigint not null default txid_current(),
  completed_at timestamptz,
  check ((status = 'completed') = (completed_at is not null))
);
create table public.game_players (
  game_id uuid not null references public.games(id),
  player_id uuid not null references public.players(id),
  seat integer not null check (seat between 0 and 3),
  name_snapshot text not null check (char_length(name_snapshot) between 1 and 40),
  primary key (game_id,player_id),
  unique (game_id,seat)
);
create index game_players_player_idx on public.game_players(player_id);
create table public.rounds (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id),
  number integer not null check (number > 0),
  request_id uuid not null unique,
  last_request_id uuid not null,
  revision integer not null default 0,
  created_at timestamptz not null default now(),
  voided_at timestamptz,
  unique (game_id,number),
  unique (id,game_id)
);
create table public.round_scores (
  round_id uuid not null,
  game_id uuid not null,
  player_id uuid not null,
  points integer not null,
  primary key (round_id,player_id),
  foreign key (round_id,game_id) references public.rounds(id,game_id),
  foreign key (game_id,player_id) references public.game_players(game_id,player_id)
);
create index round_scores_participant_idx on public.round_scores(game_id,player_id);
create table public.round_revisions (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.rounds(id),
  request_id uuid not null unique,
  action text not null check (action in ('create','correct','void')),
  before_scores jsonb,
  after_scores jsonb not null,
  actor_id uuid not null references auth.users(id),
  transaction_id bigint not null default txid_current(),
  created_at timestamptz not null default now()
);
create index round_revisions_round_idx on public.round_revisions(round_id);

alter table public.app_admin enable row level security;
create policy own_admin_registration on public.app_admin for select to authenticated
  using (user_id = (select auth.uid()));
revoke all on public.app_admin from anon, authenticated;
grant select on public.app_admin to authenticated;

do $$
declare t text;
begin
  foreach t in array array['players','games','game_players','rounds','round_scores','round_revisions'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant select, insert, update on public.%I to authenticated',t);
    execute format('create policy admin_read on public.%I for select to authenticated using (exists (select 1 from public.app_admin where user_id = (select auth.uid())))',t);
    if t <> 'round_revisions' then
      execute format('create policy admin_insert on public.%I for insert to authenticated with check (exists (select 1 from public.app_admin where user_id = (select auth.uid())))',t);
      execute format('create policy admin_update on public.%I for update to authenticated using (exists (select 1 from public.app_admin where user_id = (select auth.uid()))) with check (exists (select 1 from public.app_admin where user_id = (select auth.uid())))',t);
    end if;
  end loop;
end $$;
-- History may only be written by triggers, during the originating transaction.
create policy trigger_insert on public.round_revisions for insert to authenticated
  with check (pg_trigger_depth() > 0 and actor_id = (select auth.uid()) and exists (select 1 from public.app_admin where user_id = (select auth.uid())));
create policy trigger_update on public.round_revisions for update to authenticated
  using (pg_trigger_depth() > 0 and transaction_id = txid_current() and exists (select 1 from public.app_admin where user_id = (select auth.uid())))
  with check (pg_trigger_depth() > 0 and transaction_id = txid_current() and actor_id = (select auth.uid()) and exists (select 1 from public.app_admin where user_id = (select auth.uid())));

create function public.score_snapshot(p_round uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_object_agg(player_id::text,points),'{}'::jsonb)
  from public.round_scores where round_id = p_round;
$$;

create function public.guard_game() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.status <> 'in_progress' or new.revision <> 0 then raise exception 'invalid_state'; end if;
    new.created_txid := txid_current();
  else
    if (new.id,new.create_request_id,new.created_at,new.created_txid,new.target_score,new.name)
      is distinct from (old.id,old.create_request_id,old.created_at,old.created_txid,old.target_score,old.name)
      then raise exception 'immutable_game'; end if;
    if new.status <> old.status and not (
      (old.status = 'in_progress' and new.status in ('completed','archived')) or
      (old.status in ('completed','archived') and new.status = 'in_progress')
    ) then raise exception 'invalid_state'; end if;
    if new.status = 'completed' and not exists (
      select 1 from public.rounds where game_id = new.id and voided_at is null
    ) then raise exception 'empty_game'; end if;
    new.revision := old.revision + 1;
  end if;
  return new;
end $$;
create trigger game_guard before insert or update on public.games for each row execute function public.guard_game();

create function public.guard_roster() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare g public.games;
begin
  if tg_op <> 'INSERT' then raise exception 'immutable_roster'; end if;
  select * into g from public.games where id = new.game_id for update;
  if not found or g.created_txid <> txid_current() or g.status <> 'in_progress' then raise exception 'immutable_roster'; end if;
  return new;
end $$;
create trigger roster_guard before insert or update on public.game_players for each row execute function public.guard_roster();

create function public.check_roster() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare gid uuid; n integer;
begin
  if tg_table_name = 'games' then gid := new.id; else gid := new.game_id; end if;
  select count(*) into n from public.game_players where game_id = gid;
  if n not between 2 and 4 then raise exception 'invalid_participants'; end if;
  return null;
end $$;
create constraint trigger complete_game_roster after insert on public.games deferrable initially deferred for each row execute function public.check_roster();
create constraint trigger valid_roster after insert on public.game_players deferrable initially deferred for each row execute function public.check_roster();

create function public.guard_round() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare s text;
begin
  select status into s from public.games where id = new.game_id for update;
  if s is distinct from 'in_progress' then raise exception 'game_read_only'; end if;
  if tg_op = 'INSERT' then
    if new.voided_at is not null then raise exception 'invalid_state'; end if;
    new.last_request_id := new.request_id;
    new.revision := 0;
  else
    if (new.id,new.game_id,new.number,new.request_id,new.created_at) is distinct from
       (old.id,old.game_id,old.number,old.request_id,old.created_at) then raise exception 'immutable_round'; end if;
    if old.voided_at is not null then raise exception 'voided_round'; end if;
    if new.last_request_id = old.last_request_id then raise exception 'new_request_required'; end if;
    new.revision := old.revision + 1;
  end if;
  update public.games set revision = revision + 1 where id = new.game_id;
  return new;
end $$;
create trigger round_guard before insert or update on public.rounds for each row execute function public.guard_round();

create function public.begin_round_revision() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare snapshot jsonb;
begin
  snapshot := public.score_snapshot(new.id);
  insert into public.round_revisions(round_id,request_id,action,before_scores,after_scores,actor_id)
  values (new.id,new.last_request_id,
    case when tg_op = 'INSERT' then 'create' when new.voided_at is not null then 'void' else 'correct' end,
    case when tg_op = 'INSERT' then null else snapshot end,snapshot,auth.uid());
  return new;
end $$;
create trigger round_history after insert or update on public.rounds for each row execute function public.begin_round_revision();

create function public.guard_score() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare r public.rounds; s text;
begin
  select status into s from public.games where id = new.game_id for update;
  select * into r from public.rounds where id = new.round_id and game_id = new.game_id for update;
  if not found or r.voided_at is not null or s is distinct from 'in_progress' then raise exception 'game_read_only'; end if;
  if tg_op = 'UPDATE' and (new.round_id,new.game_id,new.player_id) is distinct from (old.round_id,old.game_id,old.player_id) then raise exception 'immutable_score'; end if;
  if not exists (select 1 from public.round_revisions where request_id = r.last_request_id and transaction_id = txid_current()) then raise exception 'round_operation_required'; end if;
  return new;
end $$;
create trigger score_guard before insert or update on public.round_scores for each row execute function public.guard_score();

create function public.audit_score() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  update public.round_revisions set after_scores = public.score_snapshot(new.round_id)
  where request_id = (select last_request_id from public.rounds where id = new.round_id)
    and transaction_id = txid_current();
  return new;
end $$;
create trigger score_history after insert or update on public.round_scores for each row execute function public.audit_score();

create function public.check_round() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare rid uuid; gid uuid; actual integer; expected integer;
begin
  if tg_table_name = 'rounds' then rid := new.id; else rid := new.round_id; end if;
  select game_id into gid from public.rounds where id = rid;
  select count(*) into actual from public.round_scores where round_id = rid;
  select count(*) into expected from public.game_players where game_id = gid;
  if actual <> expected or expected not between 2 and 4 then raise exception 'incomplete_round'; end if;
  if exists (
    select 1 from public.round_scores s join public.rounds r on r.id = s.round_id
    where s.game_id = gid and r.voided_at is null group by s.player_id
    having abs(sum(s.points)) > 9007199254740991
  ) then raise exception 'score_overflow'; end if;
  return null;
end $$;
create constraint trigger complete_round after insert or update on public.rounds deferrable initially deferred for each row execute function public.check_round();
create constraint trigger complete_scores after insert or update on public.round_scores deferrable initially deferred for each row execute function public.check_round();

create function public.create_game(p_request_id uuid,p_players uuid[],p_name text default '',p_target integer default 1000)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare gid uuid; pid uuid; n integer := 0; pname text;
begin
  if not exists (select 1 from public.app_admin where user_id = auth.uid()) then raise exception 'forbidden'; end if;
  select id into gid from public.games where create_request_id = p_request_id;
  if found then return gid; end if;
  if cardinality(p_players) not between 2 and 4 or cardinality(p_players) <> (select count(distinct x) from unnest(p_players) x) then raise exception 'invalid_participants'; end if;
  insert into public.games(create_request_id,name,target_score) values(p_request_id,btrim(p_name),p_target) returning id into gid;
  foreach pid in array p_players loop
    select name into pname from public.players where id = pid and archived_at is null;
    if not found then raise exception 'invalid_participants'; end if;
    insert into public.game_players values(gid,pid,n,pname);
    n := n + 1;
  end loop;
  return gid;
end $$;

create function public.save_round(p_game_id uuid,p_expected_revision integer,p_request_id uuid,p_scores jsonb,p_round_id uuid default null,p_void boolean default false)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare g public.games; rid uuid; saved public.round_revisions; snapshot jsonb;
begin
  if not exists (select 1 from public.app_admin where user_id = auth.uid()) then raise exception 'forbidden'; end if;
  select * into g from public.games where id = p_game_id for update;
  if not found then raise exception 'not_found'; end if;
  select h.* into saved from public.round_revisions h join public.rounds r on r.id = h.round_id where h.request_id = p_request_id and r.game_id = p_game_id;
  if found then
    if (p_round_id is not null and p_round_id <> saved.round_id) or
       ((saved.action = 'void') <> p_void) or (not p_void and saved.after_scores <> p_scores)
    then raise exception 'request_reused'; end if;
    return saved.round_id;
  end if;
  if g.status <> 'in_progress' then raise exception 'game_read_only'; end if;
  if g.revision <> p_expected_revision then raise exception 'stale_revision'; end if;
  if not p_void then
    if jsonb_typeof(p_scores) is distinct from 'object' then raise exception 'invalid_scores'; end if;
    if (select count(*) from jsonb_object_keys(p_scores)) <> (select count(*) from public.game_players where game_id = p_game_id)
      or exists(select 1 from jsonb_each(p_scores) e where not exists(select 1 from public.game_players gp where gp.game_id=p_game_id and gp.player_id::text=e.key))
      or exists(select 1 from jsonb_each(p_scores) e where jsonb_typeof(e.value) <> 'number' or e.value::text !~ '^-?(0|[1-9][0-9]*)$')
      then raise exception 'invalid_scores'; end if;
    if exists(select 1 from jsonb_each_text(p_scores) e where e.value::numeric not between -2147483648 and 2147483647) then raise exception 'invalid_scores'; end if;
  end if;
  if p_round_id is null then
    if p_void then raise exception 'invalid_state'; end if;
    insert into public.rounds(game_id,number,request_id,last_request_id)
    select p_game_id,coalesce(max(number),0)+1,p_request_id,p_request_id from public.rounds where game_id=p_game_id returning id into rid;
    insert into public.round_scores(round_id,game_id,player_id,points)
    select rid,p_game_id,e.key::uuid,e.value::integer from jsonb_each_text(p_scores) e;
  else
    update public.rounds set last_request_id=p_request_id,voided_at=case when p_void then now() else null end
    where id=p_round_id and game_id=p_game_id returning id into rid;
    if not found then raise exception 'not_found'; end if;
    if not p_void then
      update public.round_scores s set points=e.value::integer from jsonb_each_text(p_scores) e where s.round_id=rid and s.player_id::text=e.key;
    end if;
  end if;
  return rid;
end $$;

create function public.change_game(p_game_id uuid,p_expected_revision integer,p_request_id uuid,p_action text)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare g public.games; next_status text;
begin
  if not exists(select 1 from public.app_admin where user_id=auth.uid()) then raise exception 'forbidden'; end if;
  select * into g from public.games where id=p_game_id for update;
  if not found then raise exception 'not_found'; end if;
  if g.last_request_id=p_request_id then return g.id; end if;
  if g.revision <> p_expected_revision then raise exception 'stale_revision'; end if;
  if p_action='complete' and g.status='in_progress' then next_status:='completed';
  elsif p_action='archive' and g.status='in_progress' then next_status:='archived';
  elsif p_action='reopen' and g.status='completed' then next_status:='in_progress';
  elsif p_action='restore' and g.status='archived' then next_status:='in_progress';
  else raise exception 'invalid_state'; end if;
  update public.games set status=next_status,completed_at=case when next_status='completed' then now() else null end,last_request_id=p_request_id where id=g.id;
  return g.id;
end $$;

create function public.read_book() returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
begin
  if not exists(select 1 from public.app_admin where user_id=auth.uid()) then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'players',(select coalesce(jsonb_agg(p order by p.created_at),'[]') from public.players p),
    'games',(select coalesce(jsonb_agg(g order by g.created_at desc),'[]') from public.games g),
    'game_players',(select coalesce(jsonb_agg(p order by p.seat),'[]') from public.game_players p),
    'rounds',(select coalesce(jsonb_agg(r order by r.number),'[]') from public.rounds r),
    'round_scores',(select coalesce(jsonb_agg(s),'[]') from public.round_scores s),
    'round_revisions',(select coalesce(jsonb_agg(h order by h.created_at),'[]') from public.round_revisions h)
  );
end $$;

-- Prevent anonymous access to callable functions, including PostgreSQL's PUBLIC default.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' loop
    execute format('revoke execute on function %s from public, anon',f.signature);
    execute format('grant execute on function %s to authenticated',f.signature);
  end loop;
end $$;
