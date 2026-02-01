-- Fix RLS Policies - Drop all existing and recreate with fixed versions

-- Step 1: Drop ALL existing policies
DROP POLICY IF EXISTS "Users can insert organizations during signup" ON organizations;
DROP POLICY IF EXISTS "Users can view their own organization" ON organizations;
DROP POLICY IF EXISTS "Users can update their own organization" ON organizations;
DROP POLICY IF EXISTS "Users can insert themselves during signup" ON users;
DROP POLICY IF EXISTS "Users can view their own record" ON users;
DROP POLICY IF EXISTS "Users can view users in same organization" ON users;
DROP POLICY IF EXISTS "Users can update their own record" ON users;
DROP POLICY IF EXISTS "Users can view users in their organization" ON users;
DROP POLICY IF EXISTS "Users can manage employees in their organization" ON employees;
DROP POLICY IF EXISTS "Users can view employees in their organization" ON employees;
DROP POLICY IF EXISTS "Users can manage employee skills in their organization" ON employee_skills;
DROP POLICY IF EXISTS "Users can manage attendance in their organization" ON attendance;
DROP POLICY IF EXISTS "Users can view attendance in their organization" ON attendance;
DROP POLICY IF EXISTS "Users can manage leave requests in their organization" ON leave_requests;
DROP POLICY IF EXISTS "Users can manage invoices in their organization" ON invoices;
DROP POLICY IF EXISTS "Users can view invoices in their organization" ON invoices;
DROP POLICY IF EXISTS "Users can manage invoice items in their organization" ON invoice_items;
DROP POLICY IF EXISTS "Users can manage placements in their organization" ON placements;
DROP POLICY IF EXISTS "Users can view placements in their organization" ON placements;
DROP POLICY IF EXISTS "Users can manage contracts in their organization" ON contracts;
DROP POLICY IF EXISTS "Users can view contracts in their organization" ON contracts;
DROP POLICY IF EXISTS "Users can manage clients in their organization" ON clients;
DROP POLICY IF EXISTS "Users can view clients in their organization" ON clients;
DROP POLICY IF EXISTS "Users can manage expenses in their organization" ON expenses;
DROP POLICY IF EXISTS "Users can view expenses in their organization" ON expenses;

-- Step 2: Create fixed policies (no infinite recursion)

-- Organizations policies
CREATE POLICY "Users can insert organizations during signup" ON organizations
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their own organization" ON organizations
    FOR SELECT USING (
        id IN (
            SELECT org_id FROM users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Users can update their own organization" ON organizations
    FOR UPDATE USING (
        id IN (
            SELECT org_id FROM users WHERE id = auth.uid()
        )
    );

-- Users policies (FIXED - no circular dependency)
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
