import { Injectable, inject } from '@angular/core';
import { SupabaseService } from '../auth/supabase';

export type Master = 'companies' | 'employees' | 'principal_employers' | 'employee_categories';
export interface MasterRow {
  id: string;
  is_active: boolean;
  [key: string]: string | boolean | null | undefined;
}
export interface CompanySummary {
  id: string;
  company_name: string;
  company_code: string;
  company_type: string;
  city: string;
  state: string;
  is_active: boolean;
  created_at: string;
  employees: { count: number }[];
}
export type Values = Record<string, string | boolean | null>;
export interface ListFilter {
  search: string;
  status: string;
  department: string;
  category: string;
  principal: string;
  page: number;
  descending: boolean;
}
export const initialFilter: ListFilter = {
  search: '',
  status: '',
  department: '',
  category: '',
  principal: '',
  page: 0,
  descending: false,
};
export const pageSize = 20;
const listFields = {
  employees:
    'id,employee_code,full_name,department,designation,employee_category_id,principal_employer_id,date_of_joining,is_active',
  principal_employers: 'id,employer_name,employer_code,address,contact_person,phone,is_active',
  employee_categories: 'id,category_name,category_code,description,is_active',
  companies: 'id,company_name,company_code,company_type,city,state,is_active',
} as const;
export const names = {
  companies: 'company_name',
  employees: 'full_name',
  principal_employers: 'employer_name',
  employee_categories: 'category_name',
} as const;
export const codes = {
  companies: 'company_code',
  employees: 'employee_code',
  principal_employers: 'employer_code',
  employee_categories: 'category_code',
} as const;

function literalPattern(value: string) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function userError(err: unknown) {
  const code = typeof err === 'object' && err && 'code' in err ? err.code : '';
  if (code === '23505')
    return 'This code is already in use. Enter a unique code for this workspace or company.';
  if (code === '23503')
    return 'The selected assignment is unavailable for this company. Refresh and choose again.';
  if (code === '23514' || code === '22007')
    return 'Check the required fields and employment dates.';
  if (code === '42501' || code === 'PGRST116')
    return 'This record is unavailable or your access has changed.';
  return 'Could not complete the request. Check your connection and try again.';
}
@Injectable({ providedIn: 'root' })
export class MasterData {
  private readonly backend = inject(SupabaseService);
  private get db() {
    if (!this.backend.client) throw new Error('Workspace unavailable');
    return this.backend.client;
  }
  async companies(): Promise<CompanySummary[]> {
    const { data, error } = await this.db
      .from('companies')
      .select(
        'id,company_name,company_code,company_type,city,state,is_active,created_at,employees(count)',
      )
      .eq('employees.is_active', true)
      .order('company_name')
      .order('id');
    if (error) throw error;
    return data;
  }
  async recentEmployees(company: string | null, abort: AbortSignal) {
    let query = this.db
      .from('employees')
      .select('id,full_name,employee_code,company_id,created_at')
      .order('created_at', { ascending: false })
      .order('id')
      .limit(5);
    if (company) query = query.eq('company_id', company);
    const { data, error } = await query.abortSignal(abort);
    if (error) throw error;
    return data as {
      id: string;
      full_name: string;
      employee_code: string;
      company_id: string;
      created_at: string;
    }[];
  }
  async list(table: Master, company: string | null, filter: ListFilter, abort: AbortSignal) {
    let q = this.db.from(table).select(listFields[table], { count: 'exact' });
    if (table !== 'companies') {
      if (!company) throw new Error('Select a company');
      q = q.eq('company_id', company);
    } else if (company) q = q.eq('id', company);
    if (filter.status) q = q.eq('is_active', filter.status === 'active');
    const search = filter.search.trim();
    if (search) {
      // Quoted PostgREST values keep punctuation within the two literal filter operands.
      const term = '"%' + literalPattern(search).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '%"';
      q = q.or(names[table] + '.ilike.' + term + ',' + codes[table] + '.ilike.' + term);
    }
    if (table === 'employees') {
      if (filter.department.trim())
        q = q.ilike('department', '%' + literalPattern(filter.department.trim()) + '%');
      if (filter.category) q = q.eq('employee_category_id', filter.category);
      if (filter.principal) q = q.eq('principal_employer_id', filter.principal);
    }
    const start = filter.page * pageSize;
    const { data, error, count } = await q
      .order(names[table], { ascending: !filter.descending })
      .order('id')
      .range(start, start + pageSize - 1)
      .abortSignal(abort);
    if (error) throw error;
    return { rows: data as unknown as MasterRow[], total: count ?? 0 };
  }
  async choices(
    company: string,
    table: 'employee_categories' | 'principal_employers',
    abort: AbortSignal,
  ) {
    const rows: MasterRow[] = [];
    for (let offset = 0; ; offset += 200) {
      const { data, error } = await this.db
        .from(table)
        .select('id,is_active,' + names[table])
        .eq('company_id', company)
        .order(names[table])
        .order('id')
        .range(offset, offset + 199)
        .abortSignal(abort);
      if (error) throw error;
      rows.push(...(data as unknown as MasterRow[]));
      if (data.length < 200) return rows;
    }
  }
  async detail(table: Master, id: string, company: string | null): Promise<MasterRow> {
    let query = this.db.from(table).select('*').eq('id', id);
    if (table !== 'companies') query = query.eq('company_id', company!);
    const { data, error } = await query.single();
    if (error) throw error;
    return data;
  }
  async save(
    table: Master,
    company: string | null,
    id: string | null,
    values: Values,
    updatedAt?: string,
  ) {
    if (table !== 'companies' && !company) throw new Error('Select a company');
    if (!id) {
      const { error } = await this.db
        .from(table)
        .insert(table === 'companies' ? values : { ...values, company_id: company })
        .select('id')
        .single();
      if (error) throw error;
    } else {
      let query = this.db.from(table).update(values).eq('id', id);
      if (table !== 'companies') query = query.eq('company_id', company!);
      if (updatedAt) query = query.eq('updated_at', updatedAt);
      const { error } = await query.select('id').single();
      if (error) throw error;
    }
  }
}
