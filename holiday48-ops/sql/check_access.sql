-- After migration. Expect two tables with RLS forced, zero direct access,
-- anon RPC only, and a limited non-login role with no RLS bypass.
select c.relname, c.relrowsecurity, c.relforcerowsecurity,
  (select count(*) from pg_catalog.pg_policy p where p.polrelid=c.oid) policy_count,
  r.rolname, has_schema_privilege(r.oid,n.oid,'usage') schema_usage,
  has_any_column_privilege(r.oid,c.oid,'select') can_read,
  has_any_column_privilege(r.oid,c.oid,'insert') can_insert,
  has_any_column_privilege(r.oid,c.oid,'update') can_change,
  has_table_privilege(r.oid,c.oid,'delete') can_delete,
  has_function_privilege(r.oid,'public.h48_record_v1(uuid,text,boolean)','execute') rpc
from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
cross join pg_catalog.pg_roles r
where n.nspname='h48_private' and c.relkind='r' and r.rolname in ('anon','authenticated')
order by 1,5;

select rolname, rolcanlogin, rolsuper, rolbypassrls, p.prosecdef,
  has_schema_privilege(r.oid,'public','create') can_create_public
from pg_catalog.pg_roles r join pg_catalog.pg_proc p on p.proowner=r.oid
where p.oid='h48_ingest.record_v1(uuid,text,boolean)'::regprocedure;
