// Database types based on our schema
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          logo_url: string | null
          email: string | null
          phone: string | null
          address: string | null
          business_type: 'security' | 'staffing' | 'procurement' | 'hybrid' | 'other'
          subscription_plan: string
          status: 'active' | 'suspended' | 'cancelled'
          feature_flags: Json | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['organizations']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['organizations']['Insert']>
      }
      users: {
        Row: {
          id: string
          org_id: string
          email: string
          password_hash: string
          first_name: string | null
          last_name: string | null
          phone: string | null
          role: 'super_admin' | 'admin' | 'manager' | 'accountant' | 'employee'
          status: string
          last_login: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      employees: {
        Row: {
          id: string
          org_id: string
          employee_id: string
          first_name: string
          last_name: string
          email: string | null
          phone: string | null
          designation: string | null
          department: string | null
          hire_date: string | null
          employment_type: 'full_time' | 'part_time' | 'contract' | 'placed'
          employee_type: 'internal' | 'security_guard' | 'placed' | 'candidate'
          status: 'active' | 'inactive' | 'terminated' | 'available_for_placement'
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          photo_url: string | null
          id_card_number: string | null
          resume_url: string | null
          availability_status: 'available' | 'placed' | 'unavailable' | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['employees']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['employees']['Insert']>
      }
      attendance: {
        Row: {
          id: string
          org_id: string
          employee_id: string
          client_id: string | null
          placement_id: string | null
          date: string
          check_in_time: string | null
          check_out_time: string | null
          check_in_location: Json | null
          check_out_location: Json | null
          location: string | null
          total_hours: number | null
          status: 'present' | 'absent' | 'late' | 'half_day'
          notes: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['attendance']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['attendance']['Insert']>
      }
      invoices: {
        Row: {
          id: string
          org_id: string
          client_id: string | null
          invoice_no: string
          invoice_type: 'security_service' | 'staffing_service' | 'placement' | 'hr_consulting' | null
          invoice_date: string
          due_date: string
          subtotal: number
          tax_rate: number
          tax_amount: number
          discount: number
          total_amount: number
          currency: string
          status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
          location: string | null
          placement_id: string | null
          notes: string | null
          pdf_url: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['invoices']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['invoices']['Insert']>
      }
      placements: {
        Row: {
          id: string
          org_id: string
          employee_id: string
          client_id: string
          position: string
          job_description: string | null
          placement_type: 'temporary' | 'semi_permanent' | 'permanent'
          start_date: string
          end_date: string | null
          billing_rate: number
          billing_frequency: 'hourly' | 'daily' | 'monthly'
          status: 'active' | 'completed' | 'terminated' | 'extended'
          notes: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['placements']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['placements']['Insert']>
      }
      contracts: {
        Row: {
          id: string
          org_id: string
          client_id: string | null
          contract_no: string
          title: string
          description: string | null
          start_date: string
          end_date: string | null
          contract_value: number | null
          currency: string
          status: 'draft' | 'active' | 'expired' | 'terminated' | 'renewed'
          renewal_reminder_days: number
          signed_by_client: boolean
          signed_by_org: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['contracts']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['contracts']['Insert']>
      }
      clients: {
        Row: {
          id: string
          org_id: string
          client_code: string | null
          name: string
          email: string | null
          phone: string | null
          address: string | null
          tax_id: string | null
          contact_person: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['clients']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['clients']['Insert']>
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
