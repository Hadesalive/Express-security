# Frontend UI Plan - Complete Screen Breakdown

This document details every screen in the mobile app, organized by feature area, with complete specifications for each.

---

## 📱 Navigation Structure

```
App Launch
    │
    ├─── [Not Authenticated] → AUTH STACK
    │       ├── Login Screen
    │       ├── Register Screen
    │       └── Forgot Password Screen
    │
    └─── [Authenticated] → MAIN APP (Bottom Tabs)
            │
            ├── 🏠 Dashboard Tab
            │   └── Dashboard Screen
            │
            ├── 👥 Employees Tab
            │   ├── Employee List Screen
            │   ├── Employee Details Screen
            │   ├── Add/Edit Employee Screen
            │   └── Employee Documents Screen
            │
            ├── 📊 Finance Tab (Stack Navigator)
            │   ├── Finance Overview Screen
            │   ├── Expenses List Screen
            │   ├── Add Expense Screen
            │   ├── Payment Requests Screen
            │   └── Budget Screen
            │
            ├── 📄 Invoices Tab
            │   ├── Invoice List Screen
            │   ├── Invoice Details Screen
            │   ├── Create Invoice Screen
            │   └── Invoice Preview Screen (PDF)
            │
            ├── 💼 Placements Tab (Staffing Only)
            │   ├── Placement List Screen
            │   ├── Placement Details Screen
            │   ├── Create Placement Screen
            │   └── Match Candidate Screen
            │
            └── ⚙️ More Tab
                ├── More Menu Screen
                ├── Contracts List Screen
                ├── Contract Details Screen
                ├── Attendance Screen
                ├── Attendance Calendar Screen
                ├── Leave Requests Screen
                ├── Payroll Screen
                ├── Payroll Details Screen
                ├── Clients List Screen
                ├── Client Details Screen
                ├── Documents Browser Screen
                ├── Reports Screen
                ├── Settings Screen
                └── Profile Screen
```

---

## 📋 Complete Screen List (40+ Screens)

### **Total Screens: 42**

| # | Screen Name | Priority | Business Type | Estimated Dev Time |
|---|-------------|----------|---------------|-------------------|
| 1-3 | Auth Screens | ✅ Done | All | ✅ Complete |
| 4 | Dashboard | ✅ Done | All | ✅ Complete |
| 5-8 | Employee Screens | 🔥 High | All | 2 weeks |
| 9-12 | Finance Screens | 🔥 High | All | 1.5 weeks |
| 13-16 | Invoice Screens | 🔥 High | All | 2 weeks |
| 17-20 | Placement Screens | 🟡 Medium | Staffing | 1.5 weeks |
| 21-24 | Contract Screens | 🟡 Medium | All | 1 week |
| 25-27 | Attendance Screens | 🔥 High | All | 1.5 weeks |
| 28-29 | Leave Screens | 🟢 Low | All | 1 week |
| 30-32 | Payroll Screens | 🟡 Medium | All | 2 weeks |
| 33-35 | Client Screens | 🟡 Medium | All | 1 week |
| 36-37 | Document Screens | 🟢 Low | All | 1 week |
| 38-39 | Report Screens | 🟢 Low | All | 1.5 weeks |
| 40-42 | Settings/Profile | 🟡 Medium | All | 1 week |

---

## 🔐 AUTHENTICATION STACK (3 Screens)

### 1. Login Screen ✅ COMPLETE
**Status**: ✅ Already built
**Path**: `src/screens/LoginScreen.tsx`

**Features**:
- ✅ Email input field
- ✅ Password input field (with show/hide toggle)
- ✅ "Remember me" checkbox (optional)
- ✅ Login button (with loading state)
- ✅ "Forgot Password?" link
- ✅ "Sign Up" link
- ✅ Error message display
- ✅ Form validation

**UI Components**:
- TextInput (email, password)
- Button (primary)
- Text links
- Error banner
- Logo/branding area

---

### 2. Register Screen ✅ COMPLETE
**Status**: ✅ Already built
**Path**: `src/screens/RegisterScreen.tsx`

**Features**:
- ✅ Personal info (first name, last name, email)
- ✅ Organization name
- ✅ Business type selection (Security/Staffing/Hybrid)
- ✅ Password fields (with confirmation)
- ✅ Terms & conditions checkbox
- ✅ Sign up button
- ✅ "Already have account?" link
- ✅ Multi-step form validation

**UI Components**:
- TextInput (multiple fields)
- SegmentedButtons (business type)
- Checkbox
- Button (primary)
- ScrollView (for longer form)

---

### 3. Forgot Password Screen 📅 TO BUILD
**Priority**: 🟢 Low (can use Supabase default)

**Features**:
- Email input field
- "Send Reset Link" button
- Back to login link
- Success confirmation message
- Email sent confirmation

**UI Components**:
- TextInput (email)
- Button
- Text/Icon feedback
- Back navigation

---

## 🏠 DASHBOARD TAB (1 Screen)

### 4. Dashboard Screen ✅ COMPLETE
**Status**: ✅ Already built
**Path**: `src/screens/DashboardScreen.tsx`

**Features**:
- ✅ Welcome header with org name
- ✅ Key metrics cards (adapt to business type)
- ✅ Pull-to-refresh
- ✅ Quick action buttons
- ✅ Recent activities list (to be enhanced)
- ✅ Notification badge

**Metrics for Security Companies**:
- Total Employees / Active Guards
- Active Contracts
- Locations Covered
- Total Revenue
- Pending Invoices

**Metrics for Staffing Companies**:
- Total Employees / Candidates
- Active Placements
- Available Candidates
- Total Revenue
- Pending Invoices

**UI Components**:
- ScrollView with RefreshControl
- Stat cards (grid layout)
- Action buttons
- Activity feed list
- Chart/Graph (optional)

**Enhancements Needed**:
- Add recent activities feed
- Add quick action buttons (Add Employee, Create Invoice, etc.)
- Add charts for revenue trends
- Add alerts/notifications section

---

## 👥 EMPLOYEES TAB (4+ Screens)

### 5. Employee List Screen 📅 TO BUILD
**Priority**: 🔥 High (MVP)
**Estimated Time**: 3 days

**Features**:
- Search bar (by name, ID, designation)
- Filter options:
  - Employee type (internal, guard, candidate, placed)
  - Status (active, inactive, available)
  - Department
  - Location (for security companies)
- Sort options (name, hire date, designation)
- Employee cards/list items showing:
  - Photo
  - Name
  - Employee ID
  - Designation
  - Status badge
  - Quick actions (call, message)
- Floating Action Button (FAB) to add new employee
- Pull-to-refresh
- Pagination/infinite scroll
- Empty state (when no employees)

**Business Type Differences**:
- **Security**: Show location assignment, guard badge
- **Staffing**: Show availability status, skills tags

**UI Components**:
- SearchBar
- Filter chips/buttons
- FlatList with cards
- FAB (Floating Action Button)
- Status badges
- Avatar/photo
- Pull-to-refresh

**Navigation**:
- Tap employee → Employee Details Screen
- Tap FAB → Add Employee Screen
- Tap call icon → Open phone dialer
- Tap filter → Filter modal/bottom sheet

---

### 6. Employee Details Screen 📅 TO BUILD
**Priority**: 🔥 High (MVP)
**Estimated Time**: 3 days

**Features**:
- **Header Section**:
  - Large photo
  - Name
  - Employee ID
  - Designation
  - Status badge
  - Edit button
  - Call/Email buttons

- **Tabs**:
  1. **Overview Tab**:
     - Personal info (email, phone, address)
     - Employment info (hire date, type, department)
     - Emergency contact
     - Documents count
     - Current assignment (security) / Current placement (staffing)
  
  2. **Attendance Tab**:
     - Attendance summary (this month)
     - Recent attendance records
     - Check-in/out times
     - Link to full attendance calendar
  
  3. **Documents Tab**:
     - ID card
     - Contracts
     - Certificates
     - Resume (staffing)
     - Upload button
  
  4. **Skills Tab** (Staffing only):
     - Skills list with levels
     - Certifications
     - Add skill button
  
  5. **History Tab**:
     - Employment history
     - Placement history (staffing)
     - Location assignments (security)
     - Performance reviews

- **Actions Menu** (3-dot menu):
  - Edit employee
  - Deactivate/Terminate
  - View payroll
  - Download documents
  - Share profile

**UI Components**:
- ScrollView
- Tabs (or SegmentedButtons)
- Info cards
- List items
- Action buttons
- Image viewer
- Status indicators

**Navigation**:
- Edit button → Add/Edit Employee Screen
- Documents → Employee Documents Screen
- Attendance → Attendance Calendar Screen

---

### 7. Add/Edit Employee Screen 📅 TO BUILD
**Priority**: 🔥 High (MVP)
**Estimated Time**: 4 days

**Features**:
- **Multi-step form**:
  
  **Step 1: Basic Info**
  - Photo upload (camera or gallery)
  - First name
  - Last name
  - Employee ID (auto-generated or manual)
  - Email
  - Phone
  
  **Step 2: Employment Details**
  - Designation
  - Department
  - Employee type (internal, guard, candidate, placed)
  - Employment type (full-time, part-time, contract)
  - Hire date
  - Status
  
  **Step 3: Personal Details**
  - Date of birth
  - Address
  - ID card number
  - Emergency contact name
  - Emergency contact phone
  
  **Step 4: Business-Specific**
  - **Security**: Location assignment, certifications
  - **Staffing**: Skills, resume upload, availability

- Form validation
- Save as draft
- Submit button
- Progress indicator

**UI Components**:
- Multi-step wizard
- Image picker
- TextInputs (various types)
- DatePicker
- Dropdown/Select
- Chips (for skills)
- Progress bar
- Save/Cancel buttons

**Navigation**:
- Save → Back to Employee Details or List
- Cancel → Confirmation dialog → Back

---

### 8. Employee Documents Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- Document categories:
  - ID Cards
  - Contracts
  - Certificates
  - Resume/CV
  - Other
- Document list with:
  - Document name
  - Type/category
  - Upload date
  - File size
  - Preview thumbnail
- Upload button (camera or files)
- View/Download/Share actions
- Delete option
- Document viewer (PDF, images)

**UI Components**:
- FlatList
- Document cards
- File picker
- Image picker
- PDF viewer
- Action buttons

---

## 💰 FINANCE TAB (4 Screens)

### 9. Finance Overview Screen 📅 TO BUILD
**Priority**: 🔥 High (MVP)
**Estimated Time**: 2 days

**Features**:
- **Summary Cards**:
  - Total expenses (this month)
  - Pending payment requests
  - Budget remaining
  - Approved vs pending
  
- **Quick Actions**:
  - Add expense
  - Create payment request
  - View budget
  
- **Recent Transactions**:
  - Last 10 expenses
  - Status indicators
  - Amount and date
  
- **Charts** (optional):
  - Expense by category (pie chart)
  - Monthly trend (line chart)

**UI Components**:
- ScrollView
- Stat cards
- Action buttons
- List preview
- Charts (optional)

**Navigation**:
- Tap "Expenses" → Expenses List Screen
- Tap "Payment Requests" → Payment Requests Screen
- Tap "Add Expense" → Add Expense Screen

---

### 10. Expenses List Screen 📅 TO BUILD
**Priority**: 🔥 High (MVP)
**Estimated Time**: 3 days

**Features**:
- Search and filter:
  - By category
  - By status (pending, approved, paid)
  - By date range
  - By location (security)
  
- Expense cards showing:
  - Category icon
  - Description
  - Amount
  - Date
  - Status badge
  - Receipt indicator (if attached)
  
- FAB to add expense
- Pull-to-refresh
- Sort options
- Swipe actions (approve/reject for managers)

**UI Components**:
- SearchBar
- Filter chips
- FlatList
- Expense cards
- FAB
- Status badges

**Navigation**:
- Tap expense → Expense Details (modal)
- Tap FAB → Add Expense Screen

---

### 11. Add Expense Screen 📅 TO BUILD
**Priority**: 🔥 High (MVP)
**Estimated Time**: 3 days

**Features**:
- Category dropdown
- Amount input
- Currency selector
- Date picker
- Description field
- Location (for security companies)
- Receipt upload (camera or gallery)
- Submit for approval button
- Save as draft

**UI Components**:
- Form fields
- Dropdown/Select
- DatePicker
- Image picker
- TextInput
- Action buttons

**Validation**:
- Amount > 0
- Category required
- Description required
- Receipt optional but recommended

---

### 12. Payment Requests Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 3 days

**Features**:
- List of payment requests (BOQ-based for security)
- Filter by status (draft, submitted, approved, paid)
- Request cards showing:
  - Request number
  - Title/description
  - Amount
  - Due date
  - Status
  - Approver
  
- Create new request button
- Approve/reject actions (for managers)
- View BOQ details
- Payment history

**UI Components**:
- FlatList
- Request cards
- Status workflow indicator
- Action buttons
- Detail modal

---

## 📄 INVOICES TAB (4 Screens)

### 13. Invoice List Screen 📅 TO BUILD
**Priority**: 🔥 High (MVP)
**Estimated Time**: 3 days

**Features**:
- Search by invoice number or client
- Filter by:
  - Status (draft, sent, paid, overdue)
  - Client
  - Date range
  - Invoice type (security service, placement, etc.)
  
- Invoice cards showing:
  - Invoice number
  - Client name
  - Amount
  - Due date
  - Status badge
  - Payment status
  
- FAB to create invoice
- Quick actions:
  - Send invoice
  - Mark as paid
  - View PDF
  
- Status indicators:
  - 🟢 Paid
  - 🟡 Sent
  - 🔴 Overdue
  - ⚪ Draft

**UI Components**:
- SearchBar
- Filter chips
- FlatList
- Invoice cards
- FAB
- Status badges
- Action menu

**Navigation**:
- Tap invoice → Invoice Details Screen
- Tap FAB → Create Invoice Screen
- Tap PDF icon → Invoice Preview Screen

---

### 14. Invoice Details Screen 📅 TO BUILD
**Priority**: 🔥 High (MVP)
**Estimated Time**: 3 days

**Features**:
- **Header**:
  - Invoice number
  - Status badge
  - Amount (large, prominent)
  - Edit button (if draft)
  
- **Client Info**:
  - Client name
  - Contact details
  - Address
  
- **Invoice Details**:
  - Invoice date
  - Due date
  - Invoice type
  - Location (security) / Placement (staffing)
  
- **Line Items**:
  - Description
  - Quantity
  - Rate
  - Amount
  - Total calculation
  
- **Amounts**:
  - Subtotal
  - Tax
  - Discount
  - Total
  
- **Payment History**:
  - Payment date
  - Amount paid
  - Payment method
  - Balance remaining
  
- **Actions**:
  - Edit (if draft)
  - Send to client (email)
  - Mark as paid
  - Record payment
  - Download PDF
  - Duplicate invoice
  - Cancel invoice

**UI Components**:
- ScrollView
- Info cards
- Line items list
- Amount breakdown
- Action buttons
- Timeline (payment history)

---

### 15. Create Invoice Screen 📅 TO BUILD
**Priority**: 🔥 High (MVP)
**Estimated Time**: 4 days

**Features**:
- **Multi-step process**:
  
  **Step 1: Client & Basic Info**
  - Select client (dropdown)
  - Invoice date
  - Due date
  - Invoice type
  - Location (security) / Select placement (staffing)
  
  **Step 2: Line Items**
  - Add item button
  - For each item:
    - Description
    - Quantity
    - Unit rate
    - Amount (auto-calculated)
  - Remove item
  - Reorder items
  
  **Step 3: Calculations**
  - Subtotal (auto)
  - Tax rate input
  - Tax amount (auto)
  - Discount input
  - Total (auto)
  - Currency
  
  **Step 4: Additional Info**
  - Notes
  - Terms & conditions (optional)
  - Payment instructions

- **Business Type Templates**:
  - **Security**: Pre-fill with location-based service items
  - **Staffing**: Pre-fill with placement hours/days

- Save as draft
- Generate and send
- Preview before sending

**UI Components**:
- Multi-step wizard
- Dropdown (client)
- DatePickers
- Dynamic list (line items)
- Number inputs
- TextArea (notes)
- Preview modal
- Action buttons

---

### 16. Invoice Preview Screen (PDF) 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- Professional invoice template
- Organization branding (logo)
- Invoice details
- Client details
- Line items table
- Amount breakdown
- Payment instructions
- Terms & conditions
- PDF viewer
- Share/Download options
- Print option (if supported)

**UI Components**:
- PDF viewer or WebView
- Share button
- Download button
- Print button (optional)

---

## 💼 PLACEMENTS TAB (4 Screens) - Staffing Companies Only

### 17. Placement List Screen 📅 TO BUILD
**Priority**: 🟡 Medium (Staffing MVP)
**Estimated Time**: 3 days

**Features**:
- Filter by:
  - Status (active, completed, terminated)
  - Client
  - Employee
  - Date range
  
- Placement cards showing:
  - Employee photo & name
  - Client name
  - Position
  - Start date
  - End date (if applicable)
  - Status badge
  - Billing rate
  
- FAB to create placement
- Quick actions:
  - View details
  - Extend placement
  - Terminate placement
  
- Summary stats:
  - Active placements count
  - Total revenue from placements

**UI Components**:
- Filter chips
- FlatList
- Placement cards
- FAB
- Status badges

**Navigation**:
- Tap placement → Placement Details Screen
- Tap FAB → Create Placement Screen

---

### 18. Placement Details Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 3 days

**Features**:
- **Header**:
  - Employee info (photo, name)
  - Client info
  - Status badge
  
- **Tabs**:
  1. **Details Tab**:
     - Position/role
     - Job description
     - Start date
     - End date
     - Placement type (temporary, semi-permanent, permanent)
     - Billing rate & frequency
     - Location/site
  
  2. **Performance Tab**:
     - Performance reviews
     - Client feedback
     - Rating
     - Comments
     - Add review button
  
  3. **Billing Tab**:
     - Billing periods
     - Hours/days worked
     - Amount billed
     - Invoices generated
     - Payment status
  
  4. **Timeline Tab**:
     - Placement created
     - Started
     - Extensions
     - Reviews
     - Completion

- **Actions Menu**:
  - Edit placement
  - Extend placement
  - Create invoice
  - Terminate placement
  - View contract

**UI Components**:
- ScrollView with tabs
- Info cards
- Timeline component
- Action buttons
- Review cards

---

### 19. Create Placement Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 4 days

**Features**:
- **Step 1: Select Employee**
  - Search available candidates
  - Filter by skills
  - Show match score
  - Employee card with skills
  
- **Step 2: Client & Position**
  - Select client
  - Position/role title
  - Job description
  - Required skills (auto-match)
  
- **Step 3: Placement Details**
  - Placement type
  - Start date
  - End date (optional for permanent)
  - Location/site
  
- **Step 4: Billing**
  - Billing rate
  - Billing frequency (hourly, daily, monthly)
  - Currency
  - Estimated total
  
- **Step 5: Additional Info**
  - Notes
  - Reporting manager
  - Contract reference

- Update employee availability status
- Create placement button

**UI Components**:
- Multi-step wizard
- Employee search & cards
- Form fields
- Dropdowns
- DatePickers
- Number inputs

---

### 20. Match Candidate Screen 📅 TO BUILD
**Priority**: 🟢 Low
**Estimated Time**: 3 days

**Features**:
- Job requirements input:
  - Required skills
  - Experience level
  - Availability
  
- Candidate matching algorithm:
  - Match by skills
  - Match by experience
  - Match by availability
  - Match score (%)
  
- Candidate cards showing:
  - Photo
  - Name
  - Match score
  - Matching skills
  - Experience
  - Availability status
  
- Select candidate → Create Placement

**UI Components**:
- Search form
- Match algorithm
- FlatList with cards
- Match score indicator
- Select button

---

## ⚙️ MORE TAB (22 Screens)

### 21. More Menu Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 1 day

**Features**:
- **Menu Sections**:
  
  **Business**
  - 📋 Contracts
  - 👥 Clients
  - 📅 Attendance
  - 🏖️ Leave Requests
  - 💰 Payroll
  - 📁 Documents
  - 📊 Reports
  
  **Account**
  - 👤 Profile
  - ⚙️ Settings
  - 🏢 Organization Settings (admin only)
  - 🔔 Notifications
  
  **Support**
  - ❓ Help & Support
  - 📖 User Guide
  - ℹ️ About
  
  **Account**
  - 🚪 Logout

**UI Components**:
- ScrollView
- List items with icons
- Section headers
- Badge indicators (for notifications)

**Navigation**:
- Each item navigates to respective screen

---

### 22. Contracts List Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- Filter by:
  - Status (active, expired, draft, terminated)
  - Client
  - Type (security service, staffing service)
  
- Contract cards showing:
  - Contract number
  - Client name
  - Title
  - Start & end dates
  - Contract value
  - Status badge
  - Renewal indicator
  
- FAB to create contract
- Renewal reminders
- Expiring soon alerts

**UI Components**:
- Filter chips
- FlatList
- Contract cards
- FAB
- Status badges
- Alert banners

---

### 23. Contract Details Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- Contract info
- Terms & conditions
- Documents attached
- Signature status
- Renewal options
- Actions (edit, renew, terminate)

---

### 24. Create Contract Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 3 days

**Features**:
- Client selection
- Contract type
- Terms input
- Dates
- Value
- Document upload
- Template selection

---

### 25. Attendance Screen 📅 TO BUILD
**Priority**: 🔥 High (MVP)
**Estimated Time**: 3 days

**Features**:
- **Today's View**:
  - Check-in button
  - Check-out button
  - Current status
  - Total hours today
  - Location display (GPS)
  
- **Quick Stats**:
  - Days present this month
  - Days absent
  - Late count
  - Total hours this month
  
- **Recent Attendance**:
  - Last 7 days
  - Status for each day
  - Check-in/out times
  
- **Actions**:
  - Check in/out (with GPS)
  - View full calendar
  - Request correction
  - View reports

**Business Type Differences**:
- **Security**: Select location before check-in
- **Staffing**: Select client site (if placed)

**UI Components**:
- Large action buttons
- Location indicator
- Status cards
- Recent list
- Timer/clock

**GPS Features**:
- Capture location on check-in/out
- Verify location (optional geo-fencing)
- Display address

---

### 26. Attendance Calendar Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 3 days

**Features**:
- Monthly calendar view
- Color-coded days:
  - 🟢 Present
  - 🔴 Absent
  - 🟡 Late
  - 🟠 Half day
  - ⚪ No record
  
- Select employee (for managers)
- Select month/year
- Day details on tap:
  - Check-in time
  - Check-out time
  - Total hours
  - Location
  - Notes
  
- Export attendance report
- Filter options

**UI Components**:
- Calendar component
- Legend
- Employee selector
- Month/year picker
- Detail modal

---

### 27. Attendance History Screen 📅 TO BUILD
**Priority**: 🟢 Low
**Estimated Time**: 2 days

**Features**:
- List view of all attendance records
- Filter by date range, employee, status
- Export to Excel/PDF
- Summary statistics

---

### 28. Leave Requests Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- **My Leave Requests** (for employees):
  - List of requests
  - Status (pending, approved, rejected)
  - Leave balance
  - Create new request button
  
- **Team Leave Requests** (for managers):
  - Pending approvals
  - Approve/reject actions
  - Leave calendar
  
- Leave types:
  - Annual leave
  - Sick leave
  - Casual leave
  - Unpaid leave

**UI Components**:
- Tabs (My Requests / Team Requests)
- Leave cards
- Balance indicator
- Action buttons
- Calendar view

---

### 29. Create Leave Request Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- Leave type selection
- Start date
- End date
- Days count (auto-calculated)
- Reason
- Attachment (medical certificate, etc.)
- Submit button
- Leave balance check

**Validation**:
- Sufficient leave balance
- No overlapping requests
- Valid date range

---

### 30. Payroll Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 3 days

**Features**:
- **For Employees**:
  - Latest salary slip
  - Salary history
  - Download salary slips
  - Tax information
  
- **For Managers/Accountants**:
  - Payroll runs list
  - Create payroll run
  - Process payroll
  - Employee-wise payroll
  - Location-wise breakdown (security)
  - Placement-wise breakdown (staffing)

**UI Components**:
- Salary slip cards
- Payroll run cards
- Action buttons
- PDF viewer

---

### 31. Payroll Run Details Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 3 days

**Features**:
- Payroll run summary
- Month & year
- Total employees
- Total amount
- Status (draft, processing, completed)
- Employee list with amounts
- Location/placement breakdown
- Process/approve button
- Export to Excel
- Download all salary slips

---

### 32. Salary Slip Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- Professional salary slip design
- Employee details
- Salary breakdown:
  - Base salary
  - Allowances
  - Overtime
  - Deductions
  - Gross salary
  - Net salary
- Payment date
- Download PDF
- Share option

---

### 33. Clients List Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- Search clients
- Client cards showing:
  - Name
  - Contact person
  - Phone/email
  - Active contracts count
  - Total revenue
  - Status
  
- FAB to add client
- Quick actions (call, email)
- Filter by status

**UI Components**:
- SearchBar
- FlatList
- Client cards
- FAB
- Action buttons

---

### 34. Client Details Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- **Tabs**:
  1. **Overview**:
     - Client info
     - Contact details
     - Address
     - Tax ID
     - Notes
  
  2. **Contracts**:
     - Active contracts
     - Contract history
     - Create new contract
  
  3. **Invoices**:
     - All invoices for client
     - Payment status
     - Outstanding balance
  
  4. **Placements** (Staffing):
     - Active placements
     - Placement history
     - Employees placed
  
  5. **Locations** (Security):
     - Service locations
     - Guards assigned
     - Service details

- Actions: Edit, Call, Email, Deactivate

---

### 35. Add/Edit Client Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- Client name
- Client code (auto-generated)
- Contact person
- Email
- Phone
- Address
- Tax ID
- Status
- Notes
- Save button

---

### 36. Documents Browser Screen 📅 TO BUILD
**Priority**: 🟢 Low
**Estimated Time**: 3 days

**Features**:
- Folder structure
- Document categories:
  - Contracts
  - Invoices
  - Employee documents
  - Company documents
  - Receipts
  - Other
  
- Document cards showing:
  - Name
  - Type
  - Size
  - Upload date
  - Uploaded by
  
- Search documents
- Filter by type, date
- Upload button
- Actions (view, download, share, delete)

**UI Components**:
- Folder tree
- FlatList
- Document cards
- File picker
- Document viewer
- Action menu

---

### 37. Document Viewer Screen 📅 TO BUILD
**Priority**: 🟢 Low
**Estimated Time**: 2 days

**Features**:
- View PDF, images, docs
- Zoom & pan
- Share
- Download
- Print (optional)

---

### 38. Reports Screen 📅 TO BUILD
**Priority**: 🟢 Low
**Estimated Time**: 3 days

**Features**:
- Report categories:
  - Financial reports
  - HR reports
  - Attendance reports
  - Payroll reports
  - Invoice reports
  - Contract reports
  
- For each report:
  - Select report type
  - Select date range
  - Select filters
  - Generate button
  - View report
  - Export (PDF, Excel)
  
- Saved reports
- Schedule reports (optional)

**Report Types**:
- Revenue by client
- Expense by category
- Attendance summary
- Payroll summary
- Invoice aging
- Contract renewals

---

### 39. Report Viewer Screen 📅 TO BUILD
**Priority**: 🟢 Low
**Estimated Time**: 2 days

**Features**:
- Report display (table, charts)
- Summary statistics
- Export options
- Share report
- Print

---

### 40. Settings Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- **App Settings**:
  - Theme (light/dark)
  - Language
  - Notifications
  - Currency
  - Date format
  
- **Organization Settings** (admin only):
  - Organization info
  - Business type
  - Subscription plan
  - Feature flags
  - Integrations
  
- **Privacy & Security**:
  - Change password
  - Two-factor authentication
  - Biometric login
  - Session management
  
- **About**:
  - App version
  - Terms & conditions
  - Privacy policy
  - Licenses

**UI Components**:
- List items with switches
- Navigation items
- Info displays

---

### 41. Profile Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- Profile photo
- Name
- Email
- Phone
- Role
- Organization
- Edit profile button
- Change password
- Logout

**UI Components**:
- Avatar/photo
- Info cards
- Action buttons

---

### 42. Edit Profile Screen 📅 TO BUILD
**Priority**: 🟡 Medium
**Estimated Time**: 2 days

**Features**:
- Edit photo
- Edit name
- Edit phone
- Edit email (with verification)
- Save button

---

## 🎨 UI/UX Standards

### Design System

**Colors**:
- Primary: #2563eb (Blue)
- Secondary: #7c3aed (Purple)
- Success: #16a34a (Green)
- Warning: #ea580c (Orange)
- Error: #dc2626 (Red)

**Typography**:
- Headlines: 24-32px
- Titles: 18-20px
- Body: 14-16px
- Captions: 12px

**Spacing**:
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px

**Components**:
- Cards: Elevated surfaces with 12px border radius
- Buttons: Rounded with 8px border radius
- Inputs: Outlined with 8px border radius
- Lists: Swipeable for quick actions

### Common Patterns

**Empty States**:
- Illustration or icon
- Descriptive message
- Call-to-action button

**Loading States**:
- Skeleton screens for lists
- Spinners for actions
- Pull-to-refresh for refreshable content

**Error States**:
- Error message with icon
- Retry button
- Back to previous screen

**Success Feedback**:
- Toast/snackbar messages
- Success icons
- Confirmation dialogs

---

## 📊 Development Priority

### Phase 1: MVP (8-10 weeks) 🔥
**Must Have**:
1. ✅ Authentication (Done)
2. ✅ Dashboard (Done)
3. Employee List & Details
4. Add/Edit Employee
5. Finance Overview & Expenses
6. Invoice List & Create
7. Attendance Check-in/out
8. Basic Settings

### Phase 2: Core Features (6-8 weeks) 🟡
**Should Have**:
9. Placement Management (Staffing)
10. Contract Management
11. Leave Requests
12. Payroll
13. Client Management
14. Attendance Calendar
15. Reports (basic)

### Phase 3: Enhancement (4-6 weeks) 🟢
**Nice to Have**:
16. Document Management
17. Advanced Reports
18. Notifications
19. Advanced Analytics
20. Performance Optimization

---

## 🎯 Screen Count Summary

| Category | Screen Count | Status |
|----------|--------------|--------|
| Authentication | 3 | ✅ 2 Done, 1 Planned |
| Dashboard | 1 | ✅ Done |
| Employees | 4 | 📅 Planned |
| Finance | 4 | 📅 Planned |
| Invoices | 4 | 📅 Planned |
| Placements | 4 | 📅 Planned |
| Contracts | 3 | 📅 Planned |
| Attendance | 3 | 📅 Planned |
| Leave | 2 | 📅 Planned |
| Payroll | 3 | 📅 Planned |
| Clients | 3 | 📅 Planned |
| Documents | 2 | 📅 Planned |
| Reports | 2 | 📅 Planned |
| Settings/Profile | 3 | 📅 Planned |
| More Menu | 1 | 📅 Planned |
| **TOTAL** | **42** | **4 Done, 38 To Build** |

---

## 🚀 Estimated Development Timeline

**Assuming 1-2 developers**:

- **Phase 1 (MVP)**: 8-10 weeks
  - Employees: 2 weeks
  - Finance: 1.5 weeks
  - Invoices: 2 weeks
  - Attendance: 1.5 weeks
  - Testing: 1-2 weeks

- **Phase 2 (Core)**: 6-8 weeks
  - Placements: 1.5 weeks
  - Contracts: 1 week
  - Leave: 1 week
  - Payroll: 2 weeks
  - Clients: 1 week
  - Testing: 1-2 weeks

- **Phase 3 (Enhancement)**: 4-6 weeks
  - Documents: 1 week
  - Reports: 1.5 weeks
  - Polish: 1-2 weeks
  - Testing: 1-2 weeks

**Total**: 18-24 weeks (4.5-6 months)

---

This comprehensive UI plan gives you a complete roadmap for building all frontend screens! 🎉
