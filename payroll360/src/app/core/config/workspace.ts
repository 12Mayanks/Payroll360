import {
  LucideBuilding,
  LucideChartColumn,
  LucideClipboardList,
  LucideFileClock,
  LucideFileSpreadsheet,
  LucideLayoutDashboard,
  LucideReceiptText,
  LucideScale,
  LucideSettings,
  LucideSlidersHorizontal,
  LucideUsers,
  type LucideIcon,
} from '@lucide/angular';

export interface WorkspacePage {
  path: string;
  title: string;
  group: 'Workspace' | 'Payroll' | 'Payslips' | 'Administration';
  icon: LucideIcon;
  description: string;
  availability: string;
  monthly?: boolean;
}

export const workspacePages: readonly WorkspacePage[] = [
  {
    path: 'dashboard',
    title: 'Dashboard',
    group: 'Workspace',
    icon: LucideLayoutDashboard,
    description: 'A summary of your companies and monthly payroll.',
    availability: '',
    monthly: true,
  },
  {
    path: 'companies',
    title: 'Companies',
    group: 'Workspace',
    icon: LucideBuilding,
    description: 'Manage client companies and their principal employers.',
    availability: '',
  },
  {
    path: 'employees',
    title: 'Employees',
    group: 'Workspace',
    icon: LucideUsers,
    description: 'Manage employee records for the active company.',
    availability: '',
  },
  {
    path: 'minimum-wages',
    title: 'Minimum Wage Master',
    group: 'Payroll',
    icon: LucideScale,
    description: 'Review wage categories, rates and effective dates.',
    availability: 'Rate entry will be available with the company wage master.',
  },
  {
    path: 'salary-configuration',
    title: 'Salary Configuration',
    group: 'Payroll',
    icon: LucideSlidersHorizontal,
    description: 'Configure earnings, deductions and employee salary structures.',
    availability: 'Salary configuration follows company and employee setup.',
  },
  {
    path: 'monthly-salary',
    title: 'Monthly Salary Entry',
    group: 'Payroll',
    icon: LucideClipboardList,
    description: 'Record attendance and salary amounts for the payroll month.',
    availability: 'Salary entry depends on company salary structures and payroll periods.',
    monthly: true,
  },
  {
    path: 'excel-import',
    title: 'Excel Import',
    group: 'Payroll',
    icon: LucideFileSpreadsheet,
    description: 'Review and import monthly salary data for one company.',
    availability: 'Workbook upload opens after import validation is available.',
    monthly: true,
  },
  {
    path: 'payslips',
    title: 'Generate Payslips',
    group: 'Payslips',
    icon: LucideReceiptText,
    description: 'Prepare payslips for the active company and payroll month.',
    availability: 'Generation opens after salary review and finalisation are implemented.',
    monthly: true,
  },
  {
    path: 'payslip-history',
    title: 'Payslip History',
    group: 'Payslips',
    icon: LucideFileClock,
    description: 'Find and download previously finalised payslips.',
    availability: 'Historical payslips will appear here after finalisation is available.',
    monthly: true,
  },
  {
    path: 'reports',
    title: 'Reports',
    group: 'Administration',
    icon: LucideChartColumn,
    description: 'Review company payroll summaries.',
    availability: 'Reporting follows the integration of finalised payroll data.',
  },
  {
    path: 'settings',
    title: 'Settings',
    group: 'Administration',
    icon: LucideSettings,
    description: 'Manage workspace preferences and payslip presentation.',
    availability: 'Workspace preferences will be available in a later phase.',
  },
];
