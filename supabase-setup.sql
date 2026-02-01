-- Multi-Tenant Business Management System - Supabase Schema
-- This script creates all necessary tables for the application

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Organizations (Tenants)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    logo_url VARCHAR(500),
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    business_type VARCHAR(50) CHECK (business_type IN ('security', 'staffing', 'procurement', 'hybrid', 'other')),
    subscription_plan VARCHAR(50) DEFAULT 'basic',
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'cancelled')),
    feature_flags JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(50),
    role VARCHAR(50) NOT NULL CHECK (role IN ('super_admin', 'admin', 'manager', 'accountant', 'employee')),
    status VARCHAR(20) DEFAULT 'active',
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clients
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    client_code VARCHAR(50),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    tax_id VARCHAR(100),
    contact_person VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Employees
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    designation VARCHAR(100),
    department VARCHAR(100),
    hire_date DATE,
    employment_type VARCHAR(50) CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'placed')),
    employee_type VARCHAR(50) CHECK (employee_type IN ('internal', 'security_guard', 'placed', 'candidate')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated', 'available_for_placement')),
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(50),
    photo_url VARCHAR(500),
    id_card_number VARCHAR(100),
    resume_url VARCHAR(500),
    availability_status VARCHAR(50) CHECK (availability_status IN ('available', 'placed', 'unavailable')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Employee Skills (for staffing companies)
CREATE TABLE employee_skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    skill VARCHAR(255) NOT NULL,
    level VARCHAR(50) CHECK (level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    years_of_experience INTEGER,
    certified BOOLEAN DEFAULT FALSE,
    certification_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(employee_id, skill)
);

-- Attendance
CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
    placement_id UUID,
    date DATE NOT NULL,
    check_in_time TIMESTAMP WITH TIME ZONE,
    check_out_time TIMESTAMP WITH TIME ZONE,
    check_in_location JSONB,
    check_out_location JSONB,
    location VARCHAR(255),
    total_hours DECIMAL(5,2),
    status VARCHAR(20) CHECK (status IN ('present', 'absent', 'late', 'half_day')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(employee_id, date)
);

-- Leave Requests
CREATE TABLE leave_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    leave_type VARCHAR(50) CHECK (leave_type IN ('annual', 'sick', 'casual', 'unpaid')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days_count DECIMAL(3,1),
    reason TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approver_id UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contracts
CREATE TABLE contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id),
    contract_no VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE,
    contract_value DECIMAL(12,2),
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('draft', 'active', 'expired', 'terminated', 'renewed')),
    renewal_reminder_days INTEGER DEFAULT 30,
    signed_by_client BOOLEAN DEFAULT FALSE,
    signed_by_org BOOLEAN DEFAULT FALSE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Placements (for staffing companies)
CREATE TABLE placements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    position VARCHAR(255) NOT NULL,
    job_description TEXT,
    placement_type VARCHAR(50) CHECK (placement_type IN ('temporary', 'semi_permanent', 'permanent')),
    start_date DATE NOT NULL,
    end_date DATE,
    billing_rate DECIMAL(12,2) NOT NULL,
    billing_frequency VARCHAR(50) CHECK (billing_frequency IN ('hourly', 'daily', 'monthly')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'terminated', 'extended')),
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invoices
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id),
    invoice_no VARCHAR(50) UNIQUE NOT NULL,
    invoice_type VARCHAR(50) CHECK (invoice_type IN ('security_service', 'staffing_service', 'placement', 'hr_consulting')),
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    tax_rate DECIMAL(5,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) DEFAULT 0,
    discount DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
    location VARCHAR(255),
    placement_id UUID REFERENCES placements(id) ON DELETE SET NULL,
    notes TEXT,
    pdf_url VARCHAR(500),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invoice Items
CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    quantity DECIMAL(10,2) DEFAULT 1,
    unit_rate DECIMAL(12,2) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    line_order INTEGER,
    placement_id UUID REFERENCES placements(id) ON DELETE SET NULL,
    location VARCHAR(255),
    employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    expense_no VARCHAR(50) UNIQUE,
    category VARCHAR(100),
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    date DATE NOT NULL,
    description TEXT,
    location VARCHAR(255),
    receipt_url VARCHAR(500),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'paid')),
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_org_id ON users(org_id);
CREATE INDEX idx_employees_org_id ON employees(org_id);
CREATE INDEX idx_employees_type ON employees(employee_type);
CREATE INDEX idx_attendance_org_employee ON attendance(org_id, employee_id);
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_invoices_org_id ON invoices(org_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_placements_org_id ON placements(org_id);
CREATE INDEX idx_placements_status ON placements(status);
CREATE INDEX idx_contracts_org_id ON contracts(org_id);
CREATE INDEX idx_clients_org_id ON clients(org_id);
CREATE INDEX idx_expenses_org_id ON expenses(org_id);

-- Enable Row Level Security (RLS)
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE placements ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Helper function to get user's org_id (bypasses RLS to prevent recursion)
CREATE OR REPLACE FUNCTION get_user_org_id()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
    user_org_id UUID;
BEGIN
    SELECT org_id INTO user_org_id
    FROM users
    WHERE id = auth.uid()
    LIMIT 1;
    RETURN user_org_id;
END;
$$;

-- RLS Policies (Users can only access data from their organization)

-- Organizations policies
CREATE POLICY "Users can insert organizations during signup" ON organizations
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their own organization" ON organizations
    FOR SELECT USING (id = get_user_org_id());

CREATE POLICY "Users can update their own organization" ON organizations
    FOR UPDATE USING (id = get_user_org_id());

-- Users policies
CREATE POLICY "Users can insert themselves during signup" ON users
    FOR INSERT WITH CHECK (id = auth.uid());

CREATE POLICY "Users can view their own record" ON users
    FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can view users in same organization" ON users
    FOR SELECT USING (
        org_id = (
            SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
        )
    );

CREATE POLICY "Users can update their own record" ON users
    FOR UPDATE USING (id = auth.uid());

-- Employees policies
CREATE POLICY "Users can manage employees in their organization" ON employees
    FOR ALL USING (
        org_id = (
            SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
        )
    );

-- Employee Skills policies
CREATE POLICY "Users can manage employee skills in their organization" ON employee_skills
    FOR ALL USING (
        org_id = (
            SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
        )
    );

-- Attendance policies
CREATE POLICY "Users can manage attendance in their organization" ON attendance
    FOR ALL USING (
        org_id = (
            SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
        )
    );

-- Leave Requests policies
CREATE POLICY "Users can manage leave requests in their organization" ON leave_requests
    FOR ALL USING (
        org_id = (
            SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
        )
    );

-- Invoices policies
CREATE POLICY "Users can manage invoices in their organization" ON invoices
    FOR ALL USING (
        org_id = (
            SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
        )
    );

-- Invoice Items policies
CREATE POLICY "Users can manage invoice items in their organization" ON invoice_items
    FOR ALL USING (
        invoice_id IN (
            SELECT id FROM invoices WHERE org_id = (
                SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
            )
        )
    );

-- Placements policies
CREATE POLICY "Users can manage placements in their organization" ON placements
    FOR ALL USING (
        org_id = (
            SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
        )
    );

-- Contracts policies
CREATE POLICY "Users can manage contracts in their organization" ON contracts
    FOR ALL USING (
        org_id = (
            SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
        )
    );

-- Clients policies
CREATE POLICY "Users can manage clients in their organization" ON clients
    FOR ALL USING (
        org_id = (
            SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
        )
    );

-- Expenses policies
CREATE POLICY "Users can manage expenses in their organization" ON expenses
    FOR ALL USING (
        org_id = (
            SELECT org_id FROM users WHERE id = auth.uid() LIMIT 1
        )
    );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_placements_updated_at BEFORE UPDATE ON placements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
