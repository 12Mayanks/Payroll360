import { Master } from '../../core/data/master-data';

export interface Field {
  key: string;
  label: string;
  required?: boolean;
  type?: 'email' | 'date' | 'checkbox' | 'select' | 'textarea';
  options?: readonly string[];
}
export interface Section {
  name: string;
  fields: Field[];
}
const field = (key: string, label: string, required = false, type?: Field['type']): Field => ({
  key,
  label,
  required,
  type,
});
const status: Section = {
  name: 'Status',
  fields: [field('is_active', 'Active', false, 'checkbox')],
};
export const labels: Record<Master, string> = {
  companies: 'company',
  employees: 'employee',
  principal_employers: 'principal employer',
  employee_categories: 'category',
};
export const fields: Record<Master, Section[]> = {
  companies: [
    {
      name: 'Basic information',
      fields: [
        field('company_name', 'Company name', true),
        field('legal_name', 'Legal name'),
        field('company_code', 'Company code', true),
        {
          ...field('company_type', 'Company type', true, 'select'),
          options: [
            'Proprietorship',
            'Partnership',
            'LLP',
            'Private Limited',
            'Public Limited',
            'Contractor',
            'Other',
          ],
        },
      ],
    },
    {
      name: 'Contact information',
      fields: [
        field('contact_person', 'Contact person'),
        field('email', 'Email', false, 'email'),
        field('phone', 'Phone'),
        field('address', 'Address', true, 'textarea'),
        field('city', 'City', true),
        field('district', 'District', true),
        field('state', 'State', true),
        field('pin_code', 'PIN code', true),
      ],
    },
    {
      name: 'Statutory registration',
      fields: [
        field('pf_establishment_code', 'PF establishment code'),
        field('esic_employer_code', 'ESIC employer code'),
        field('gstin', 'GSTIN'),
        field('pan', 'PAN'),
      ],
    },
    status,
  ],
  employees: [
    {
      name: 'Basic information',
      fields: [
        field('employee_code', 'Employee code', true),
        field('full_name', 'Full name', true),
        field('date_of_joining', 'Joining date', true, 'date'),
        field('employment_type', 'Employment type', true),
      ],
    },
    {
      name: 'Employment details',
      fields: [
        field('department', 'Department'),
        field('designation', 'Designation'),
        field('employee_category_id', 'Employee category', false, 'select'),
        field('principal_employer_id', 'Principal employer', false, 'select'),
        field('date_of_leaving', 'Leaving date', false, 'date'),
      ],
    },
    {
      name: 'Statutory information',
      fields: [
        field('uan', 'UAN'),
        field('esic_number', 'ESIC insurance number'),
        field('pf_applicable', 'PF applicable', false, 'checkbox'),
        field('esic_applicable', 'ESIC applicable', false, 'checkbox'),
      ],
    },
    status,
  ],
  principal_employers: [
    {
      name: 'Principal employer details',
      fields: [
        field('employer_name', 'Employer name', true),
        field('employer_code', 'Employer code'),
        field('address', 'Address', true, 'textarea'),
        field('contact_person', 'Contact person'),
        field('phone', 'Phone'),
      ],
    },
    status,
  ],
  employee_categories: [
    {
      name: 'Category details',
      fields: [
        field('category_name', 'Category name', true),
        field('category_code', 'Category code', true),
        field('description', 'Description', false, 'textarea'),
      ],
    },
    status,
  ],
};

export const columns: Record<Master, Field[]> = {
  companies: [
    field('company_name', 'Company'),
    field('company_code', 'Code'),
    field('company_type', 'Type'),
    field('location', 'Location'),
    field('employees', 'Active employees'),
  ],
  employees: [
    field('employee_code', 'Code'),
    field('full_name', 'Name'),
    field('department', 'Department'),
    field('designation', 'Designation'),
    field('employee_category_id', 'Category'),
    field('principal_employer_id', 'Principal employer'),
    field('date_of_joining', 'Joined'),
  ],
  principal_employers: [
    field('employer_name', 'Principal employer'),
    field('employer_code', 'Code'),
    field('contact_person', 'Contact person'),
    field('phone', 'Phone'),
  ],
  employee_categories: [
    field('category_name', 'Category'),
    field('category_code', 'Code'),
    field('description', 'Description'),
  ],
};
