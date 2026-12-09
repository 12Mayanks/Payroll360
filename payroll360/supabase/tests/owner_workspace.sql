-- Run in a single session on an EMPTY disposable database, before provisioning.
begin;
do $$ begin
  if exists (select 1 from public.profiles) or exists (select 1 from public.companies) then
    raise exception 'Use an empty disposable database';
  end if;
end $$;
create function pg_temp.verify(ok boolean, description text) returns void language plpgsql as $$
begin if ok is distinct from true then raise exception 'Verification failed: %', description; end if; end $$;
create function pg_temp.expect_error(command text, expected text) returns void language plpgsql as $$
begin
  begin execute command;
  exception when others then
    if sqlstate = expected then return; end if;
    raise;
  end;
  raise exception 'Expected SQLSTATE %, operation succeeded', expected;
end $$;
insert into auth.users(id,email) values ('10000000-0000-4000-8000-000000000001','owner@example.invalid'),('10000000-0000-4000-8000-000000000002','other@example.invalid');
insert into public.profiles(id,full_name,is_active) values ('10000000-0000-4000-8000-000000000001','Synthetic owner',true);

select pg_temp.verify((select count(*)=6 and bool_and(relrowsecurity and has_table_privilege('authenticated',oid,'select') and not has_table_privilege('anon',oid,'select') and not has_table_privilege('authenticated',oid,'delete')) from pg_class where relnamespace='public'::regnamespace and relname in ('profiles','companies','employees','principal_employers','employee_categories','audit_logs')),'Six protected tables with explicit grants');
select pg_temp.verify((select not has_function_privilege('authenticated','public.payroll_audit_change()','execute') and not has_function_privilege('anon','public.payroll_audit_change()','execute')),'Trigger function execution restricted');
select pg_temp.expect_error($test$insert into public.profiles(id,full_name,is_active) values ('10000000-0000-4000-8000-000000000002','Other',true)$test$,'23505');
set local role anon;
select pg_temp.expect_error($test$select * from public.companies$test$,'42501');
select pg_temp.expect_error($test$select * from public.employees$test$,'42501');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true),
       set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
insert into public.companies(company_name,company_code,company_type,address,city,district,state,pin_code) values ('Synthetic company','TEST-A','Other','Test address','Test city','Test district','Test state','000001');
insert into public.companies(company_name,company_code,company_type,address,city,district,state,pin_code) values ('Synthetic company','TEST-B','Other','Test address','Test city','Test district','Test state','000001');
select pg_temp.verify((select count(*)=2 and bool_and(owner_id=auth.uid()) from public.companies),'Owner assigned automatically');
select pg_temp.expect_error($test$insert into public.companies(company_name,company_code,company_type,address,city,district,state,pin_code) values ('Synthetic company','test-a','Other','Test address','Test city','Test district','Test state','000001')$test$,'23505');
select pg_temp.expect_error($test$update public.companies set owner_id='10000000-0000-4000-8000-000000000002'$test$,'42501');
update public.companies set city='Updated city' where company_code='TEST-A';
update public.companies set is_active=false where company_code='TEST-A';
select pg_temp.expect_error($test$insert into public.employees(company_id,employee_code,full_name,date_of_joining,employment_type) values ((select id from public.companies where company_code='TEST-A'),'0001','Synthetic employee','2026-01-10','Regular')$test$,'42501');
update public.companies set is_active=true where company_code='TEST-A';
insert into public.employee_categories(company_id,category_name,category_code) values ((select id from public.companies where company_code='TEST-B'),'Synthetic category','SC');
insert into public.principal_employers(company_id,employer_name,address) values ((select id from public.companies where company_code='TEST-B'),'Synthetic principal','Test address');
insert into public.employees(company_id,employee_code,full_name,date_of_joining,employment_type) values ((select id from public.companies where company_code='TEST-A'),'0001','Synthetic employee','2026-01-10','Regular');
insert into public.employees(company_id,employee_code,full_name,date_of_joining,employment_type) values ((select id from public.companies where company_code='TEST-B'),'0001','Synthetic employee','2026-01-10','Regular');
select pg_temp.expect_error($test$insert into public.employees(company_id,employee_code,full_name,date_of_joining,employment_type) values ((select id from public.companies where company_code='TEST-A'),'0001','Synthetic employee','2026-01-10','Regular')$test$,'23505');
select pg_temp.verify((select count(*)=2 and bool_and(employee_code='0001' and uan is null and esic_number is null) from public.employees),'Company-local codes and optional identifiers');
select pg_temp.expect_error($test$update public.employees set date_of_leaving='2025-01-01'$test$,'23514');
select pg_temp.expect_error($test$update public.employees set employee_category_id=(select id from public.employee_categories) where company_id=(select id from public.companies where company_code='TEST-A')$test$,'23503');
select pg_temp.expect_error($test$update public.employees set principal_employer_id=(select id from public.principal_employers) where company_id=(select id from public.companies where company_code='TEST-A')$test$,'23503');
select pg_temp.expect_error($test$update public.employees set company_id=(select id from public.companies where company_code='TEST-B')$test$,'42501');
update public.employees set employee_category_id=(select id from public.employee_categories), principal_employer_id=(select id from public.principal_employers)
where company_id=(select id from public.companies where company_code='TEST-B');
select pg_temp.verify((select count(*)=1 from public.employees where employee_category_id is not null and principal_employer_id is not null),'Same-company assignments succeed');
update public.employees set department='Workshop',uan='000001',pf_applicable=true,is_active=false where company_id=(select id from public.companies where company_code='TEST-A');
update public.employees set is_active=true where company_id=(select id from public.companies where company_code='TEST-A');
select pg_temp.verify((select count(*)=1 from public.employees where department='Workshop' and uan='000001' and pf_applicable and is_active),'Employee edit and reactivation');
select pg_temp.verify((select count(distinct action)=4 from public.audit_logs where record_type='companies'),'Company audit lifecycle');
select pg_temp.verify((select bool_and(change_summary=record_type || ' ' || action and actor_id=auth.uid()) from public.audit_logs),'Audit provenance and redaction');
select pg_temp.expect_error($test$update public.audit_logs set change_summary=change_summary$test$,'42501');
select pg_temp.expect_error($test$delete from public.audit_logs$test$,'42501');
select pg_temp.expect_error($test$insert into public.audit_logs(action) values ('created')$test$,'42501');
select pg_temp.expect_error($test$delete from public.employees$test$,'42501');
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true),
       set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
select pg_temp.verify((select count(*)=0 from public.profiles),'Unprovisioned user cannot read profiles');
select pg_temp.verify((select count(*)=0 from public.companies),'Unprovisioned user cannot read companies');
select pg_temp.verify((select count(*)=0 from public.employees),'Unprovisioned user cannot read employees');
select pg_temp.verify((select count(*)=0 from public.audit_logs),'Unprovisioned user cannot read audit_logs');
select pg_temp.expect_error($test$insert into public.companies(company_name,company_code,company_type,address,city,district,state,pin_code) values ('Synthetic company','TEST-C','Other','Test address','Test city','Test district','Test state','000001')$test$,'42501');
select pg_temp.expect_error($test$insert into public.employees(company_id,employee_code,full_name,date_of_joining,employment_type) values ('20000000-0000-4000-8000-000000000001','0001','Synthetic employee','2026-01-10','Regular')$test$,'42501');
with changed as (update public.employees set is_active=false returning id)
select pg_temp.verify(count(*)=0,'Unauthorised employee update') from changed;
select pg_temp.expect_error($test$delete from public.employees$test$,'42501');
select pg_temp.expect_error($test$insert into public.profiles(id,full_name,is_active) values ('10000000-0000-4000-8000-000000000002','Other',true)$test$,'42501');
select pg_temp.expect_error($test$update public.profiles set is_active=true$test$,'42501');
reset role;
update public.profiles set is_active=false where id='10000000-0000-4000-8000-000000000001';
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true),
       set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
select pg_temp.verify((select count(*)=0 from public.companies),'Inactive owner loses company access');
select pg_temp.verify((select count(*)=0 from public.employees),'Inactive owner loses employee access');
select pg_temp.expect_error($test$insert into public.companies(company_name,company_code,company_type,address,city,district,state,pin_code) values ('Synthetic company','TEST-D','Other','Test address','Test city','Test district','Test state','000001')$test$,'42501');
reset role;
insert into public.profiles(id,full_name,is_active) values ('10000000-0000-4000-8000-000000000002','Replacement test owner',true);
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true),
       set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
select pg_temp.verify((select count(*)=0 from public.companies),'Active profile cannot access previous owner companies');
select pg_temp.verify((select count(*)=0 from public.employees),'Active profile cannot access previous owner employees');
rollback;
