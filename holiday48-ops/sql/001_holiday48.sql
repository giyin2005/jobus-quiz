-- Run once as a single migration on the existing jobus-analytics database.
-- No enabled credentials are seeded. No game data is exposed through the Data API.
create schema h48_private;
create schema h48_ingest;
revoke all on schema h48_ingest from public, anon, authenticated;
grant usage on schema h48_ingest to anon;
revoke all on schema h48_private from public, anon, authenticated;
create role h48_rpc_writer nologin noinherit nobypassrls;
grant h48_rpc_writer to current_user;
grant usage on schema h48_private to h48_rpc_writer;

create table h48_private.writers (
  digest bytea primary key check (octet_length(digest) = 32),
  test_only boolean not null default true
);
create table h48_private.events (
  event_id uuid primary key check (substr(event_id::text,15,1)='4'
    and substr(event_id::text,20,1) in ('8','9','a','b')),
  received_at timestamptz not null default now(),
  version text not null default '0.2.2',
  is_test boolean not null default true,
  code text not null check (code in (
    'start','reset','replay','vote.fun','vote.ok','vote.lost',
    'first.bed','first.phone','first.tv','first.coffee','first.clean','first.party',
    'first.message','first.study','first.chill','first.plan','first.pet','first.trip',
    'finish.bed','finish.phone','finish.tv','finish.coffee','finish.clean','finish.party',
    'finish.message','finish.study','finish.chill','finish.pet','finish.trip'
  ))
);
create index h48_friends_by_time on h48_private.events(received_at,code) where not is_test;
revoke all on h48_private.writers,h48_private.events from public, anon, authenticated;
alter table h48_private.writers enable row level security;
alter table h48_private.writers force row level security;
alter table h48_private.events enable row level security;
alter table h48_private.events force row level security;
grant select on h48_private.writers to h48_rpc_writer;
grant insert(event_id,code,is_test), select(event_id,code,is_test) on h48_private.events to h48_rpc_writer;
create policy writer_lookup on h48_private.writers for select to h48_rpc_writer using (true);
create policy dedupe on h48_private.events for select to h48_rpc_writer using (true);
create policy append_event on h48_private.events for insert to h48_rpc_writer with check (true);

-- POST only. The server proves possession of a branch-specific random key.
-- PostgREST sets request.headers from the actual request, not RPC arguments.
create function h48_ingest.record_v1(p_id uuid, p_code text, p_test boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare
  credential text := current_setting('request.headers',true)::jsonb ->> 'x-h48-ingest';
  only_tests boolean;
begin
  if credential is null or credential !~ '^[0-9a-f]{64}$' then
    raise insufficient_privilege;
  end if;
  select test_only into only_tests from h48_private.writers
    where digest = sha256(convert_to(credential,'UTF8'));
  if not found or p_test is null or (only_tests and not p_test) then
    raise insufficient_privilege;
  end if;
  insert into h48_private.events(event_id, code, is_test) values(p_id, p_code, p_test)
    on conflict (event_id) do nothing;
  if not found and not exists (
    select 1 from h48_private.events
    where event_id=p_id and code=p_code and is_test=p_test
  ) then
    return 'conflict';
  end if;
  return case when p_test then 'test' else 'friends' end;
end
$$;
revoke all on function h48_ingest.record_v1(uuid,text,boolean) from public,anon,authenticated,service_role;
grant execute on function h48_ingest.record_v1(uuid,text,boolean) to anon;
grant usage, create on schema h48_ingest to h48_rpc_writer;
alter function h48_ingest.record_v1(uuid,text,boolean) owner to h48_rpc_writer;
revoke create on schema h48_ingest from h48_rpc_writer;

-- Data API entrypoint has no elevated rights. Only the isolated implementation
-- can access the two RLS-protected tables. Never expose h48_ingest via PostgREST.
create function public.h48_record_v1(p_id uuid, p_code text, p_test boolean)
returns text language sql security invoker set search_path = '' as $$
  select h48_ingest.record_v1(p_id,p_code,p_test)
$$;
revoke all on function public.h48_record_v1(uuid,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.h48_record_v1(uuid,text,boolean) to anon;

-- Read through the privileged SQL editor. No raw event IDs or test traffic.
create view h48_private.friends_daily with (security_invoker=true) as
  select (received_at at time zone 'Asia/Taipei')::date as day, version, code,
         count(*) as events
  from h48_private.events where is_test is false
  group by 1,2,3;
revoke all on h48_private.friends_daily from public, anon, authenticated;
