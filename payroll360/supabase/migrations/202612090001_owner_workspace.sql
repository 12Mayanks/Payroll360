begin;

create table public.profiles (
  id uuid primary key references auth.users(id), full_name text not null check (btrim(full_name) <> ''),
  is_active boolean not null default false, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index profiles_single_active on public.profiles(is_active) where is_active;

create table public.companies (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references public.profiles(id),
  company_name text not null check (btrim(company_name) <> ''), legal_name text,
  company_code text not null check (btrim(company_code) <> ''),
  company_type text not null check (company_type in ('Proprietorship','Partnership','LLP','Private Limited','Public Limited','Contractor','Other')),
  contact_person text, email text, phone text,
  address text not null check (btrim(address) <> ''), city text not null check (btrim(city) <> ''),
  district text not null check (btrim(district) <> ''), state text not null check (btrim(state) <> ''),
  pin_code text not null check (pin_code ~ '^[0-9]{6}$'),
  pf_establishment_code text, esic_employer_code text, gstin text, pan text,
  is_active boolean not null default true, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index companies_owner_code on public.companies(owner_id, lower(btrim(company_code)));

create table public.principal_employers (
  id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id), employer_name text not null check (btrim(employer_name) <> ''),
  employer_code text check (btrim(employer_code) <> ''), address text not null check (btrim(address) <> ''),
  contact_person text, phone text, is_active boolean not null default true, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(), unique(company_id,id)
);
create unique index principal_company_code on public.principal_employers(company_id,lower(btrim(employer_code))) where employer_code is not null;

create table public.employee_categories (
  id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id), category_name text not null check (btrim(category_name) <> ''),
  category_code text not null check (btrim(category_code) <> ''), description text,
  is_active boolean not null default true, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(), unique(company_id,id)
);
create unique index category_company_code on public.employee_categories(company_id,lower(btrim(category_code)));

create table public.employees (
  id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id), employee_code text not null check (btrim(employee_code) <> ''),
  full_name text not null check (btrim(full_name) <> ''), department text, designation text,
  employee_category_id uuid, principal_employer_id uuid, date_of_joining date not null, date_of_leaving date,
  employment_type text not null check (btrim(employment_type) <> ''), uan text, esic_number text,
  pf_applicable boolean not null default false, esic_applicable boolean not null default false,
  is_active boolean not null default true, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(), check (date_of_leaving >= date_of_joining),
  foreign key(company_id,employee_category_id) references public.employee_categories(company_id,id),
  foreign key(company_id,principal_employer_id) references public.principal_employers(company_id,id)
);
create unique index employee_company_code on public.employees(company_id,lower(btrim(employee_code)));
create index employees_name on public.employees(company_id,full_name,id);
create index employees_recent on public.employees(company_id,created_at desc);
create index employees_category on public.employees(company_id,employee_category_id);
create index employees_principal on public.employees(company_id,principal_employer_id);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id), actor_id uuid not null references public.profiles(id),
  action text not null check (action in ('created','modified','deactivated','reactivated')),
  record_type text not null, record_id uuid not null, change_summary text not null,
  created_at timestamptz not null default now()
);
create index audit_company_time on public.audit_logs(company_id,created_at desc);

create function public.payroll_touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end $$;

create function public.payroll_audit_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  tenant uuid;
  actor uuid := auth.uid();
  operation text;
begin
  if tg_table_schema <> 'public' or tg_table_name not in ('companies','employees','principal_employers','employee_categories') then
    raise exception 'Invalid audit source';
  end if;
  if tg_table_name = 'companies' then tenant := new.id; else tenant := new.company_id; end if;
  if not exists (select 1 from public.companies c join public.profiles p on p.id=c.owner_id
                 where c.id=tenant and c.owner_id=actor and p.is_active) then
    raise exception 'Unauthorised operation' using errcode='42501';
  end if;
  operation := case when tg_op='INSERT' then 'created'
                    when old.is_active and not new.is_active then 'deactivated'
                    when not old.is_active and new.is_active then 'reactivated'
                    else 'modified' end;
  insert into public.audit_logs(company_id,actor_id,action,record_type,record_id,change_summary)
  values (tenant,actor,operation,tg_table_name,new.id,tg_table_name || ' ' || operation);
  return new;
end $$;
revoke all on function public.payroll_touch_updated_at(), public.payroll_audit_change() from public, anon, authenticated;

alter table public.profiles enable row level security;
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
create trigger touch_updated_at before update on public.profiles
for each row execute function public.payroll_touch_updated_at();

alter table public.companies enable row level security;
revoke all on table public.companies from public, anon, authenticated;
grant select on table public.companies to authenticated;
create trigger touch_updated_at before update on public.companies
for each row execute function public.payroll_touch_updated_at();

alter table public.principal_employers enable row level security;
revoke all on table public.principal_employers from public, anon, authenticated;
grant select on table public.principal_employers to authenticated;
create trigger touch_updated_at before update on public.principal_employers
for each row execute function public.payroll_touch_updated_at();

alter table public.employee_categories enable row level security;
revoke all on table public.employee_categories from public, anon, authenticated;
grant select on table public.employee_categories to authenticated;
create trigger touch_updated_at before update on public.employee_categories
for each row execute function public.payroll_touch_updated_at();

alter table public.employees enable row level security;
revoke all on table public.employees from public, anon, authenticated;
grant select on table public.employees to authenticated;
create trigger touch_updated_at before update on public.employees
for each row execute function public.payroll_touch_updated_at();

alter table public.audit_logs enable row level security;
revoke all on table public.audit_logs from public, anon, authenticated;
grant select on table public.audit_logs to authenticated;

create policy own_active_profile on public.profiles for select to authenticated using (id=(select auth.uid()) and is_active);
create policy owner_read on public.companies for select to authenticated using (owner_id = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active));
create policy owner_create on public.companies for insert to authenticated with check (owner_id = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active));
create policy owner_edit on public.companies for update to authenticated using (owner_id = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active)) with check (owner_id = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active));

create policy owner_read on public.principal_employers for select to authenticated using (exists (select 1 from public.companies c where c.id=principal_employers.company_id and c.owner_id=(select auth.uid())));
create policy owner_create on public.principal_employers for insert to authenticated with check (exists (select 1 from public.companies c where c.id=principal_employers.company_id and c.owner_id=(select auth.uid()) and c.is_active));
create policy owner_edit on public.principal_employers for update to authenticated using (exists (select 1 from public.companies c where c.id=principal_employers.company_id and c.owner_id=(select auth.uid()) and c.is_active)) with check (exists (select 1 from public.companies c where c.id=principal_employers.company_id and c.owner_id=(select auth.uid()) and c.is_active));

create policy owner_read on public.employee_categories for select to authenticated using (exists (select 1 from public.companies c where c.id=employee_categories.company_id and c.owner_id=(select auth.uid())));
create policy owner_create on public.employee_categories for insert to authenticated with check (exists (select 1 from public.companies c where c.id=employee_categories.company_id and c.owner_id=(select auth.uid()) and c.is_active));
create policy owner_edit on public.employee_categories for update to authenticated using (exists (select 1 from public.companies c where c.id=employee_categories.company_id and c.owner_id=(select auth.uid()) and c.is_active)) with check (exists (select 1 from public.companies c where c.id=employee_categories.company_id and c.owner_id=(select auth.uid()) and c.is_active));

create policy owner_read on public.employees for select to authenticated using (exists (select 1 from public.companies c where c.id=employees.company_id and c.owner_id=(select auth.uid())));
create policy owner_create on public.employees for insert to authenticated with check (exists (select 1 from public.companies c where c.id=employees.company_id and c.owner_id=(select auth.uid()) and c.is_active));
create policy owner_edit on public.employees for update to authenticated using (exists (select 1 from public.companies c where c.id=employees.company_id and c.owner_id=(select auth.uid()) and c.is_active)) with check (exists (select 1 from public.companies c where c.id=employees.company_id and c.owner_id=(select auth.uid()) and c.is_active));

create policy owner_read on public.audit_logs for select to authenticated using (exists (select 1 from public.companies c where c.id=audit_logs.company_id and c.owner_id=(select auth.uid())));

grant insert (company_name, legal_name, company_code, company_type, contact_person, email, phone, address, city, district, state, pin_code, pf_establishment_code, esic_employer_code, gstin, pan, is_active) on public.companies to authenticated;
grant update (company_name, legal_name, company_code, company_type, contact_person, email, phone, address, city, district, state, pin_code, pf_establishment_code, esic_employer_code, gstin, pan, is_active) on public.companies to authenticated;
create trigger audit_change after insert or update on public.companies
for each row execute function public.payroll_audit_change();

grant insert (company_id, employer_name, employer_code, address, contact_person, phone, is_active) on public.principal_employers to authenticated;
grant update (employer_name, employer_code, address, contact_person, phone, is_active) on public.principal_employers to authenticated;
create trigger audit_change after insert or update on public.principal_employers
for each row execute function public.payroll_audit_change();

grant insert (company_id, category_name, category_code, description, is_active) on public.employee_categories to authenticated;
grant update (category_name, category_code, description, is_active) on public.employee_categories to authenticated;
create trigger audit_change after insert or update on public.employee_categories
for each row execute function public.payroll_audit_change();

grant insert (company_id, employee_code, full_name, department, designation, employee_category_id, principal_employer_id, date_of_joining, date_of_leaving, employment_type, uan, esic_number, pf_applicable, esic_applicable, is_active) on public.employees to authenticated;
grant update (employee_code, full_name, department, designation, employee_category_id, principal_employer_id, date_of_joining, date_of_leaving, employment_type, uan, esic_number, pf_applicable, esic_applicable, is_active) on public.employees to authenticated;
create trigger audit_change after insert or update on public.employees
for each row execute function public.payroll_audit_change();

commit;
