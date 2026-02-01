# Business Types Comparison & Feature Mapping

## Overview

This multi-tenant system supports different business types, each with specific workflows and features. The system adapts dynamically based on the organization's `business_type` field.

---

## Supported Business Types

1. **Security** - Security services companies managing guards and security contracts
2. **Staffing/Procurement** - Staffing companies placing employees with client organizations
3. **Hybrid** - Companies operating both security and staffing services
4. **Other** - Custom business types with configurable features

---

## Feature Comparison Matrix

| Feature | Security Companies | Staffing Companies | Notes |
|---------|-------------------|-------------------|-------|
| **Employee Management** | Security guards | Internal staff + Candidates/Placed employees | Different employee types |
| **Attendance** | Location-based (Lungi, Newton) | Client-site or office-based | GPS tracking for both |
| **Contracts** | Security service agreements | Staffing/placement agreements | Different contract types |
| **Invoicing** | Service-based (per location/guard) | Placement-based (per employee/hour) | Different billing models |
| **Payroll** | Location-based salary breakdown | Internal + placed employee payroll | May handle client payroll |
| **Placements** | ❌ Not applicable | ✅ Core feature | Staffing-specific |
| **Skills Database** | ❌ Not applicable | ✅ For candidate matching | Staffing-specific |
| **Client Management** | Security service clients | Staffing/HR consulting clients | Same structure, different context |

---

## Detailed Feature Mapping

### 1. Employee Management

#### Security Companies
- **Focus**: Security guards
- **Employee Types**: `security_guard`, `internal`
- **Key Attributes**:
  - Guard assignments to locations
  - Security certifications
  - Training records
  - Guard performance metrics
  - Location assignments (e.g., Lungi, Newton)

#### Staffing Companies
- **Focus**: Internal staff + candidate pool + placed employees
- **Employee Types**: `internal`, `candidate`, `placed`
- **Key Attributes**:
  - Skills and qualifications tracking
  - Resume/CV management
  - Availability status
  - Placement history
  - Client assignments (which client they're placed with)
  - Performance reviews from clients

**Database Fields:**
```sql
employee_type: 'internal' | 'security_guard' | 'placed' | 'candidate'
availability_status: 'available' | 'placed' | 'unavailable' (for staffing)
location: VARCHAR -- For security (e.g., 'Lungi', 'Newton')
placement_id: UUID -- For staffing (current placement)
```

---

### 2. Attendance Management

#### Security Companies
- **Location-Based Tracking**
  - Guards check in/out at client locations
  - GPS verification at specific sites
  - Location field: "Lungi", "Newton", etc.
  - Shift assignments per location
  - Patrol tracking (if applicable)

#### Staffing Companies
- **Client-Site or Office Tracking**
  - Placed employees track attendance at client sites
  - Internal staff track at company office
  - Client association for placed employees
  - Placement-based attendance reports

**Database Fields:**
```sql
-- Both types use same table, different context
location: VARCHAR -- For security (physical location name)
client_id: UUID -- For staffing (client where employee is placed)
placement_id: UUID -- For staffing (link to placement)
```

---

### 3. Contracts

#### Security Companies
- **Security Service Contracts**
  - Service agreements for security personnel deployment
  - Location-based contracts (e.g., TBEA Security Services - Lungi site)
  - Contract types: `security_service`, `guard_deployment`
  - Terms include: number of guards, locations, service hours, response time SLAs

#### Staffing Companies
- **Staffing & Placement Contracts**
  - Staffing service agreements with clients
  - Placement contracts (per employee or bulk)
  - Contract types: `staffing_service`, `placement_agreement`, `hr_consulting`
  - Terms include: placement duration, billing rates, replacement policies

**Common Features:**
- Contract templates per business type
- Renewal tracking
- SLA management
- Document storage

---

### 4. Invoice Management

#### Security Companies
- **Service-Based Invoicing**
  - Invoice type: `security_service`
  - Line items: Security services, number of guards, location, period
  - Examples:
    - "Security Services - Lungi Site - December 2024"
    - "5 Guards × 30 days × $X rate = $Total"
  - Location-based breakdowns
  - Monthly/periodic billing cycles

#### Staffing Companies
- **Placement-Based Invoicing**
  - Invoice types: `staffing_service`, `placement`, `hr_consulting`
  - Line items: Placement fees, hours worked, consulting hours
  - Examples:
    - "Placement Service - John Doe - November 2024"
    - "160 hours × $Y rate = $Total"
    - "HR Consulting - 40 hours × $Z rate = $Total"
  - Per-placement or bulk invoicing
  - Time-based billing (hourly/daily/monthly)

**Common Features:**
- PDF generation
- Payment tracking
- Automated reminders
- Tax calculations

---

### 5. Payroll

#### Security Companies
- **Location-Based Payroll**
  - Salary structures per guard
  - Location-based allowances (e.g., Lungi site allowance)
  - Shift allowances
  - Monthly payroll runs
  - Location breakdown reports
  - Example: "Lungi Guards - Total: $X, Newton Guards - Total: $Y"

#### Staffing Companies
- **Multi-Entity Payroll**
  - Internal employee payroll
  - Placed employee payroll (if company handles it)
  - Benefits administration
  - Multi-client payroll tracking
  - Placement-based compensation tracking

**Common Features:**
- Salary slip generation
- Tax calculations
- Deductions and allowances
- Payroll reports

---

### 6. Placement Management (Staffing Companies Only)

**Features:**
- **Placement Creation**
  - Match candidates to client job requirements
  - Create placement: Employee + Client + Position
  - Set placement duration (temporary/semi-permanent/permanent)
  - Define billing rate and terms

- **Placement Tracking**
  - Active placements dashboard
  - Placement status (active, completed, terminated, extended)
  - Employee placement history
  - Client placement history
  - Placement performance tracking

- **Placement Billing**
  - Link placements to invoices
  - Track hours/days worked
  - Generate placement-based invoices
  - Placement revenue tracking

**Key Tables:**
- `placements` - Main placement records
- `placement_reviews` - Performance reviews
- `placement_extensions` - Extension requests
- `placement_billing` - Links placements to invoices

**Not Applicable for Security Companies**

---

### 7. Skills & Candidate Management (Staffing Companies Only)

**Features:**
- **Skills Database**
  - Track employee/candidate skills
  - Skill levels (beginner, intermediate, advanced, expert)
  - Certifications
  - Years of experience per skill

- **Candidate Matching**
  - Search candidates by skills
  - Match candidates to job requirements
  - Availability status tracking
  - Resume/CV management

**Key Tables:**
- `employee_skills` - Skills per employee
- Employee search with skill filters

**Not Applicable for Security Companies**

---

### 8. Client Management

#### Security Companies
- **Security Service Clients**
  - Clients receiving security services
  - Client locations (e.g., TBEA - Lungi site, TBEA - Newton site)
  - Service contracts per client
  - Security guard assignments per client/location

#### Staffing Companies
- **Staffing/HR Consulting Clients**
  - Clients receiving staffing services
  - HR consulting clients
  - Placement clients
  - Multiple placements per client

**Common Structure:**
- Same client table structure
- Business-type-specific relationships
- Client-wise reporting

---

## Dashboard Metrics (Business-Type-Specific)

### Security Companies Dashboard
- **KPIs:**
  - Active Guards Count
  - Locations Covered
  - Active Security Contracts
  - Revenue (by location)
  - Guard Utilization Rate

- **Charts:**
  - Guards per Location
  - Revenue by Location
  - Contract Status Distribution
  - Attendance by Location

### Staffing Companies Dashboard
- **KPIs:**
  - Active Placements Count
  - Available Candidates
  - Placement Revenue
  - Client Satisfaction Score
  - Placement Success Rate

- **Charts:**
  - Placements by Status
  - Revenue by Client
  - Candidate Skills Distribution
  - Placement Duration Trends

---

## Module Enablement Logic

The system uses `feature_flags` in the `organizations` table to enable/disable modules:

```json
{
  "placements": true,  // Only for staffing companies
  "skills_management": true,  // Only for staffing companies
  "location_tracking": true,  // For security companies
  "guard_assignments": true,  // For security companies
  "hr_consulting": true,  // For staffing companies
  "business_consulting": true  // For staffing companies
}
```

**Implementation:**
- On organization creation, set `business_type`
- System automatically sets `feature_flags` based on business type
- Mobile app shows/hides features based on feature flags
- API endpoints check feature flags before allowing operations

---

## API Endpoint Variations

### Same Endpoints, Different Context

**GET /api/employees**
- **Security**: Returns guards + internal staff
- **Staffing**: Returns candidates + internal staff + placed employees
- Filters: `?employee_type=security_guard` vs `?employee_type=placed`

**GET /api/invoices**
- **Security**: Returns security service invoices
- **Staffing**: Returns placement/staffing service invoices
- Filters: `?invoice_type=security_service` vs `?invoice_type=placement`

**GET /api/contracts**
- **Security**: Returns security service contracts
- **Staffing**: Returns staffing/placement contracts
- Filters: `?contract_type=security_service` vs `?contract_type=staffing_service`

### Business-Type-Specific Endpoints

**Staffing Only:**
- `/api/placements/*` - All placement endpoints
- `/api/employees/search?skills=...` - Candidate search by skills
- `/api/employees/:id/skills` - Skills management

**Security Only:**
- `/api/guards/assignments` - Guard location assignments
- `/api/attendance/location/:location` - Location-based attendance

---

## Data Isolation Strategy

1. **Organization-Level Isolation**
   - All data filtered by `org_id`
   - Users can only access their organization's data

2. **Business-Type Context**
   - Features available based on `business_type`
   - Queries may include business-type-specific filters
   - Reports adapt to business type

3. **Feature Flags**
   - API endpoints check feature flags
   - Mobile app UI adapts to enabled features
   - Database queries may be simplified based on business type

---

## Migration Paths

### From Security to Hybrid
1. Update `business_type` to `hybrid`
2. Enable placement-related feature flags
3. Add skills tracking to existing employees
4. Migrate some employees to `candidate` type if applicable

### From Staffing to Hybrid
1. Update `business_type` to `hybrid`
2. Enable security-related feature flags
3. Add location tracking capabilities
4. Create security guard employee types

---

## Best Practices

1. **Clear Business Type Selection**
   - Set business type during organization onboarding
   - Provide clear descriptions of each type

2. **Feature Discovery**
   - Mobile app should clearly show available features
   - Onboarding flow should explain business-type-specific features

3. **Data Migration**
   - When changing business type, provide migration tools
   - Warn users about data that might not apply to new type

4. **Reporting**
   - All reports should be business-type-aware
   - Dashboard KPIs should match business type
   - Export formats may vary by business type

---

This comparison document helps developers understand how the system adapts to different business types while maintaining a unified codebase and database structure.
