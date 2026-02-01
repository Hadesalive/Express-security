# Technical Architecture Document

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Mobile App (Frontend)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   iOS App    │  │ Android App  │  │  Web Admin   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS/REST API
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Gateway / Load Balancer               │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend Services                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Auth Service│  │ Business API │  │  File Service│      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  PostgreSQL  │  │    Redis     │  │  S3/Storage  │
│  (Main DB)   │  │   (Cache)    │  │  (Documents) │
└──────────────┘  └──────────────┘  └──────────────┘
```

---

## Recommended Tech Stack

### Frontend (Mobile)
**Primary Recommendation: React Native**
- **Pros**: Code once for iOS & Android, large community, many libraries
- **Framework**: React Native 0.72+
- **State Management**: Redux Toolkit or Zustand
- **Navigation**: React Navigation v6
- **UI Library**: React Native Paper or NativeBase
- **Forms**: React Hook Form + Yup validation
- **HTTP Client**: Axios
- **Offline**: Redux Persist / AsyncStorage

**Alternative: Flutter**
- **Pros**: Excellent performance, beautiful UI, single codebase
- **Language**: Dart
- **State Management**: Provider or Riverpod
- **HTTP**: Dio package
- **Database**: Hive or SQLite

### Backend
**Primary Recommendation: Node.js + Express**
- **Language**: TypeScript/JavaScript
- **Framework**: Express.js or NestJS (recommended for larger projects)
- **ORM**: Prisma or TypeORM (with PostgreSQL)
- **Validation**: Joi or Zod
- **Authentication**: Passport.js + JWT

**Alternative Options:**
- **Python**: Django + Django REST Framework
- **.NET**: ASP.NET Core with Entity Framework

### Database
**Primary Database: PostgreSQL**
- Multi-tenant support with row-level security
- Excellent for relational data (invoices, payroll, employees)
- JSON support for flexible data

**Cache: Redis**
- Session storage
- Rate limiting
- Real-time notifications

### File Storage
- **AWS S3** or **Azure Blob Storage**
- For documents, receipts, salary slips, invoices PDFs

### Infrastructure
- **Cloud Provider**: AWS / Azure / Google Cloud
- **Containerization**: Docker
- **Orchestration**: Kubernetes (optional for scale)
- **CI/CD**: GitHub Actions / GitLab CI

---

## Database Schema Design

### Core Multi-Tenant Tables

```sql
-- Organizations (Tenants)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    logo_url VARCHAR(500),
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    business_type VARCHAR(50), -- security, staffing, procurement, hybrid, other
    subscription_plan VARCHAR(50) DEFAULT 'basic',
    status VARCHAR(20) DEFAULT 'active', -- active, suspended, cancelled
    feature_flags JSONB, -- Store feature configurations per business type
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(50),
    role VARCHAR(50) NOT NULL, -- super_admin, admin, manager, accountant, employee
    status VARCHAR(20) DEFAULT 'active',
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for multi-tenant queries
CREATE INDEX idx_users_org_id ON users(org_id);
```

### HR Module Tables

```sql
-- Employees
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id VARCHAR(50) UNIQUE NOT NULL, -- Custom employee ID
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    designation VARCHAR(100),
    department VARCHAR(100),
    hire_date DATE,
    employment_type VARCHAR(50), -- full_time, part_time, contract, placed
    employee_type VARCHAR(50), -- internal, security_guard, placed, candidate
    status VARCHAR(20) DEFAULT 'active', -- active, inactive, terminated, available_for_placement
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(50),
    photo_url VARCHAR(500),
    id_card_number VARCHAR(100),
    resume_url VARCHAR(500), -- For staffing companies
    availability_status VARCHAR(50), -- available, placed, unavailable -- For staffing companies
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Attendance
CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id) ON DELETE SET NULL, -- For placed employees
    placement_id UUID REFERENCES placements(id) ON DELETE SET NULL, -- For placed employees
    date DATE NOT NULL,
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    check_in_location JSONB, -- {lat, lng, address}
    check_out_location JSONB,
    location VARCHAR(255), -- For security companies (e.g., Lungi, Newton)
    total_hours DECIMAL(5,2),
    status VARCHAR(20), -- present, absent, late, half_day
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(employee_id, date)
);

-- Leave Requests
CREATE TABLE leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    leave_type VARCHAR(50), -- annual, sick, casual, unpaid
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days_count DECIMAL(3,1),
    reason TEXT,
    status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
    approver_id UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Employee Documents
CREATE TABLE employee_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    document_type VARCHAR(50), -- id_card, contract, certificate, other
    file_name VARCHAR(255),
    file_url VARCHAR(500) NOT NULL,
    file_size BIGINT,
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_employees_org_id ON employees(org_id);
CREATE INDEX idx_attendance_org_employee ON attendance(org_id, employee_id);
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_leave_requests_employee ON leave_requests(employee_id);
```

### Finance Module Tables

```sql
-- Expense Categories
CREATE TABLE expense_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Expenses
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    expense_no VARCHAR(50) UNIQUE,
    category_id UUID REFERENCES expense_categories(id),
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    date DATE NOT NULL,
    description TEXT,
    location VARCHAR(255), -- e.g., Lungi, Newton
    receipt_url VARCHAR(500),
    status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected, paid
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Payment Requests (BOQ-based)
CREATE TABLE payment_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    request_no VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255),
    description TEXT,
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    due_date DATE,
    status VARCHAR(20) DEFAULT 'draft', -- draft, submitted, approved, paid, rejected
    created_by UUID REFERENCES users(id),
    approver_id UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    paid_at TIMESTAMP,
    boq_data JSONB, -- Store BOQ structure as JSON
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Budgets
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    category_id UUID REFERENCES expense_categories(id),
    month INTEGER NOT NULL, -- 1-12
    year INTEGER NOT NULL,
    budgeted_amount DECIMAL(12,2) NOT NULL,
    spent_amount DECIMAL(12,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(org_id, category_id, month, year)
);

-- Create indexes
CREATE INDEX idx_expenses_org_id ON expenses(org_id);
CREATE INDEX idx_expenses_date ON expenses(date);
CREATE INDEX idx_payment_requests_org_id ON payment_requests(org_id);
```

### Payroll Module Tables

```sql
-- Salary Structures
CREATE TABLE salary_structures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    base_salary DECIMAL(12,2) NOT NULL,
    allowances JSONB, -- {housing: 1000, transport: 500, ...}
    deductions JSONB, -- {tax: 200, insurance: 100, ...}
    effective_from DATE NOT NULL,
    effective_to DATE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Payroll Runs
CREATE TABLE payroll_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    run_no VARCHAR(50) UNIQUE NOT NULL,
    month INTEGER NOT NULL,
    year INTEGER NOT NULL,
    total_employees INTEGER,
    total_amount DECIMAL(12,2),
    status VARCHAR(20) DEFAULT 'draft', -- draft, processing, completed, paid
    processed_by UUID REFERENCES users(id),
    processed_at TIMESTAMP,
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(org_id, month, year)
);

-- Payroll Details
CREATE TABLE payroll_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payroll_run_id UUID REFERENCES payroll_runs(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    base_salary DECIMAL(12,2) NOT NULL,
    allowances DECIMAL(12,2) DEFAULT 0,
    overtime DECIMAL(12,2) DEFAULT 0,
    deductions DECIMAL(12,2) DEFAULT 0,
    gross_salary DECIMAL(12,2) NOT NULL,
    net_salary DECIMAL(12,2) NOT NULL,
    location VARCHAR(255), -- e.g., Lungi, Newton
    salary_slip_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(payroll_run_id, employee_id)
);

-- Create indexes
CREATE INDEX idx_salary_structures_employee ON salary_structures(employee_id);
CREATE INDEX idx_payroll_runs_org_date ON payroll_runs(org_id, year, month);
```

### Invoice Module Tables

```sql
-- Clients
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    client_code VARCHAR(50),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    tax_id VARCHAR(100),
    contact_person VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Invoices
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id),
    invoice_no VARCHAR(50) UNIQUE NOT NULL,
    invoice_type VARCHAR(50), -- security_service, staffing_service, placement, hr_consulting
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    tax_rate DECIMAL(5,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) DEFAULT 0,
    discount DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'draft', -- draft, sent, paid, overdue, cancelled
    location VARCHAR(255), -- e.g., Lungi, Newton (for security companies)
    placement_id UUID REFERENCES placements(id) ON DELETE SET NULL, -- For staffing companies
    notes TEXT,
    pdf_url VARCHAR(500),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Invoice Items
CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    quantity DECIMAL(10,2) DEFAULT 1,
    unit_rate DECIMAL(12,2) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    line_order INTEGER,
    placement_id UUID REFERENCES placements(id) ON DELETE SET NULL, -- Link to placement for staffing
    location VARCHAR(255), -- For security companies (e.g., Lungi, Newton)
    employee_id UUID REFERENCES employees(id) ON DELETE SET NULL, -- For staffing companies
    created_at TIMESTAMP DEFAULT NOW()
);

-- Invoice Payments
CREATE TABLE invoice_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    payment_date DATE NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(50), -- cash, bank_transfer, cheque, card
    reference_number VARCHAR(100),
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_clients_org_id ON clients(org_id);
CREATE INDEX idx_invoices_org_id ON invoices(org_id);
CREATE INDEX idx_invoices_client_id ON invoices(client_id);
CREATE INDEX idx_invoices_date ON invoices(invoice_date);
CREATE INDEX idx_invoices_status ON invoices(status);
```

### Contract Module Tables

```sql
-- Contracts
CREATE TABLE contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id),
    contract_no VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE,
    contract_value DECIMAL(12,2),
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'active', -- draft, active, expired, terminated, renewed
    renewal_reminder_days INTEGER DEFAULT 30,
    signed_by_client BOOLEAN DEFAULT FALSE,
    signed_by_org BOOLEAN DEFAULT FALSE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Contract Terms
CREATE TABLE contract_terms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
    term_type VARCHAR(50), -- service_description, pricing, sla, termination, other
    title VARCHAR(255),
    description TEXT,
    order_index INTEGER,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Contract Documents
CREATE TABLE contract_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
    document_type VARCHAR(50), -- main_contract, amendment, letter, other
    file_name VARCHAR(255),
    file_url VARCHAR(500) NOT NULL,
    file_size BIGINT,
    version INTEGER DEFAULT 1,
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Contract Renewals
CREATE TABLE contract_renewals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
    renewal_date DATE NOT NULL,
    new_end_date DATE,
    new_value DECIMAL(12,2),
    status VARCHAR(20) DEFAULT 'pending', -- pending, completed, declined
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_contracts_org_id ON contracts(org_id);
CREATE INDEX idx_contracts_client_id ON contracts(client_id);
CREATE INDEX idx_contracts_dates ON contracts(start_date, end_date);
```

### Placement Management Tables (Staffing Companies)

```sql
-- Placements
CREATE TABLE placements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    position VARCHAR(255) NOT NULL,
    job_description TEXT,
    placement_type VARCHAR(50), -- temporary, semi_permanent, permanent
    start_date DATE NOT NULL,
    end_date DATE,
    billing_rate DECIMAL(12,2) NOT NULL,
    billing_frequency VARCHAR(50), -- hourly, daily, monthly
    status VARCHAR(20) DEFAULT 'active', -- active, completed, terminated, extended
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Placement Reviews
CREATE TABLE placement_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    placement_id UUID REFERENCES placements(id) ON DELETE CASCADE,
    review_date DATE NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comments TEXT,
    reviewed_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Placement Extensions
CREATE TABLE placement_extensions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    placement_id UUID REFERENCES placements(id) ON DELETE CASCADE,
    new_end_date DATE NOT NULL,
    new_rate DECIMAL(12,2),
    reason TEXT,
    status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Placement Billing (Links placements to invoices)
CREATE TABLE placement_billing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    placement_id UUID REFERENCES placements(id) ON DELETE CASCADE,
    invoice_id UUID REFERENCES invoices(id) ON DELETE SET NULL,
    billing_period_start DATE NOT NULL,
    billing_period_end DATE NOT NULL,
    hours_worked DECIMAL(10,2),
    days_worked INTEGER,
    amount DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Employee Skills (For staffing companies - candidate matching)
CREATE TABLE employee_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    skill VARCHAR(255) NOT NULL,
    level VARCHAR(50), -- beginner, intermediate, advanced, expert
    years_of_experience INTEGER,
    certified BOOLEAN DEFAULT FALSE,
    certification_date DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(employee_id, skill)
);

-- Create indexes
CREATE INDEX idx_placements_org_id ON placements(org_id);
CREATE INDEX idx_placements_employee_id ON placements(employee_id);
CREATE INDEX idx_placements_client_id ON placements(client_id);
CREATE INDEX idx_placements_status ON placements(status);
CREATE INDEX idx_placements_dates ON placements(start_date, end_date);
CREATE INDEX idx_placement_billing_placement_id ON placement_billing(placement_id);
CREATE INDEX idx_employee_skills_employee_id ON employee_skills(employee_id);
CREATE INDEX idx_employee_skills_skill ON employee_skills(skill);
```

### Document Management Tables

```sql
-- Document Folders
CREATE TABLE document_folders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES document_folders(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Documents
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    folder_id UUID REFERENCES document_folders(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(50), -- pdf, excel, word, image, other
    file_size BIGINT,
    mime_type VARCHAR(100),
    description TEXT,
    tags TEXT[], -- Array of tags
    uploaded_by UUID REFERENCES users(id),
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_documents_org_id ON documents(org_id);
CREATE INDEX idx_documents_folder_id ON documents(folder_id);
CREATE INDEX idx_documents_tags ON documents USING GIN(tags);
```

### Audit & System Tables

```sql
-- Audit Logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL, -- create, update, delete, view
    entity_type VARCHAR(50) NOT NULL, -- employee, invoice, contract, etc.
    entity_id UUID,
    changes JSONB, -- Store before/after changes
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    type VARCHAR(50), -- info, warning, error, success
    related_entity_type VARCHAR(50),
    related_entity_id UUID,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_audit_logs_org_id ON audit_logs(org_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, is_read);
```

---

## API Endpoint Structure

### Authentication
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh-token
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
```

### Organizations (Multi-Tenancy)
```
GET    /api/organizations
POST   /api/organizations
GET    /api/organizations/:id
PUT    /api/organizations/:id
DELETE /api/organizations/:id
POST   /api/organizations/switch
```

### Employees
```
GET    /api/employees
POST   /api/employees
GET    /api/employees/:id
PUT    /api/employees/:id
DELETE /api/employees/:id
GET    /api/employees/:id/documents
POST   /api/employees/:id/documents
GET    /api/employees/:id/skills (Staffing Companies)
POST   /api/employees/:id/skills (Staffing Companies)
GET    /api/employees/search?skills=...&availability=... (Staffing Companies)
GET    /api/employees/candidates (Staffing Companies - available for placement)
```

### Attendance
```
GET    /api/attendance
POST   /api/attendance/check-in
POST   /api/attendance/check-out
GET    /api/attendance/employee/:id
GET    /api/attendance/reports
```

### Expenses
```
GET    /api/expenses
POST   /api/expenses
GET    /api/expenses/:id
PUT    /api/expenses/:id
POST   /api/expenses/:id/approve
DELETE /api/expenses/:id
```

### Payment Requests
```
GET    /api/payment-requests
POST   /api/payment-requests
GET    /api/payment-requests/:id
PUT    /api/payment-requests/:id
POST   /api/payment-requests/:id/approve
```

### Payroll
```
GET    /api/payroll/runs
POST   /api/payroll/runs
GET    /api/payroll/runs/:id
POST   /api/payroll/runs/:id/process
GET    /api/payroll/employees/:id
GET    /api/payroll/slips/:id
```

### Invoices
```
GET    /api/invoices
POST   /api/invoices
GET    /api/invoices/:id
PUT    /api/invoices/:id
POST   /api/invoices/:id/send
POST   /api/invoices/:id/payments
GET    /api/invoices/:id/pdf
```

### Contracts
```
GET    /api/contracts
POST   /api/contracts
GET    /api/contracts/:id
PUT    /api/contracts/:id
GET    /api/contracts/:id/renewals
POST   /api/contracts/:id/renewals
```

### Placements (Staffing Companies)
```
GET    /api/placements
POST   /api/placements
GET    /api/placements/:id
PUT    /api/placements/:id
DELETE /api/placements/:id
GET    /api/placements/employee/:employeeId
GET    /api/placements/client/:clientId
GET    /api/placements/:id/reviews
POST   /api/placements/:id/reviews
GET    /api/placements/:id/extensions
POST   /api/placements/:id/extensions
POST   /api/placements/:id/terminate
GET    /api/placements/reports
```

### Documents
```
GET    /api/documents
POST   /api/documents
GET    /api/documents/:id
DELETE /api/documents/:id
GET    /api/documents/folders
POST   /api/documents/folders
```

### Reports & Dashboard
```
GET    /api/dashboard/stats
GET    /api/reports/financial
GET    /api/reports/payroll
GET    /api/reports/attendance
```

---

## Security Considerations

### Multi-Tenant Data Isolation

1. **Row-Level Security**: Always filter by `org_id` in queries
2. **Middleware**: Validate user's organization access on every request
3. **Database**: Use PostgreSQL Row Level Security (RLS) policies

Example Prisma middleware:
```typescript
prisma.$use(async (params, next) => {
  if (params.model && !params.args.where.org_id) {
    params.args.where = {
      ...params.args.where,
      org_id: currentUser.org_id
    };
  }
  return next(params);
});
```

### Authentication Flow

1. User logs in with email/password
2. Backend validates and returns JWT token + refresh token
3. JWT contains: `{ userId, orgId, role }`
4. Client stores token securely
5. All API requests include JWT in Authorization header
6. Backend validates token and extracts org_id for data filtering

---

## Deployment Architecture

### Development
- Local development servers
- Local PostgreSQL database
- Local file storage

### Staging
- Cloud VM (AWS EC2 / Azure VM)
- Managed PostgreSQL (RDS / Azure Database)
- S3 / Blob Storage for files
- Separate staging environment

### Production
- Load balanced backend servers
- Managed database with read replicas
- CDN for static assets
- Monitoring and logging (CloudWatch / Application Insights)
- Automated backups

---

## Performance Optimization

1. **Database**
   - Proper indexing on frequently queried columns
   - Query optimization
   - Connection pooling

2. **Caching**
   - Redis for frequently accessed data
   - Cache organization settings, user permissions
   - TTL-based cache invalidation

3. **File Storage**
   - CDN for document delivery
   - Image compression
   - Lazy loading

4. **Mobile App**
   - Pagination for lists
   - Image caching
   - Offline data storage
   - Lazy loading

---

This architecture provides a scalable, secure foundation for the multi-tenant security company management system.
