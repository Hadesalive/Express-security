import { Database } from './database.types';

// Type aliases for easier use
export type Organization = Database['public']['Tables']['organizations']['Row'];
export type User = Database['public']['Tables']['users']['Row'];
export type Employee = Database['public']['Tables']['employees']['Row'];
export type Attendance = Database['public']['Tables']['attendance']['Row'];
export type Invoice = Database['public']['Tables']['invoices']['Row'];
export type Placement = Database['public']['Tables']['placements']['Row'];
export type Contract = Database['public']['Tables']['contracts']['Row'];
export type Client = Database['public']['Tables']['clients']['Row'];

// Auth types
export interface AuthUser {
  id: string;
  email: string;
  role: User['role'];
  org_id: string;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  status?: string | null;
  organization?: Organization;
}

// Navigation types
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: undefined;
  EmployeeDetails: { employeeId: string };
  InvoiceDetails: { invoiceId: string };
  PlacementDetails: { placementId: string };
  ContractDetails: { contractId: string };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Employees: undefined;
  Invoices: undefined;
  Contracts: undefined;
  Placements: undefined;
  More: undefined;
};

// Form types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  organizationName: string;
  businessType: Organization['business_type'];
}

export interface EmployeeFormData {
  employee_id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  designation?: string;
  department?: string;
  hire_date?: string;
  employment_type: Employee['employment_type'];
  employee_type: Employee['employee_type'];
}

// Dashboard types
export interface DashboardStats {
  totalEmployees: number;
  activeContracts: number;
  totalRevenue: number;
  pendingInvoices: number;
  activePlacements?: number; // For staffing companies
  availableCandidates?: number; // For staffing companies
  activeGuards?: number; // For security companies
  locationsCovered?: number; // For security companies
}

// Client Location types
export interface ClientLocation {
  id: string;
  org_id: string;
  client_id: string;
  location_code: string | null;
  location_name: string;
  address: string | null;
  contact_person: string | null;
  contact_phone: string | null;
  gps_coordinates: { lat: number; lng: number } | null;
  location_type: string | null;
  status: 'active' | 'inactive';
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// Guard Assignment types
export interface GuardAssignment {
  id: string;
  org_id: string;
  employee_id: string;
  client_id: string;
  location_id: string;
  assignment_code: string | null;
  position: string | null;
  start_date: string;
  end_date: string | null;
  schedule_type: 'fixed' | 'rotating' | 'on_call';
  work_days: string | null;
  shift_start_time: string | null;
  shift_end_time: string | null;
  hours_per_day: number | null;
  hours_per_week: number | null;
  hourly_rate: number | null;
  daily_rate: number | null;
  monthly_rate: number | null;
  status: 'active' | 'completed' | 'suspended' | 'cancelled';
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// Extended types with joined data
export interface ClientLocationWithDetails extends ClientLocation {
  client_name?: string;
  active_guards_count?: number;
}

export interface GuardAssignmentWithDetails extends GuardAssignment {
  guard_name?: string;
  guard_employee_id?: string;
  guard_phone?: string;
  client_name?: string;
  location_name?: string;
  location_address?: string;
}

export * from './database.types';
