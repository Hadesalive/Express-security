# Security Company MVP - Administrative System

## 🎯 MVP Goals

Build a custom mobile app to manage:
- **Staff** (Security guards by location)
- **Invoices** (Location-based billing)
- **BOQs** (Bill of Quantities/Payment Requests)
- **Documents & Photos** (Contracts, employee documents)
- **Expense Tracking** (Salaries, water, fuel by location)
- **Records Database** (Track all transactions and records)

---

## 📊 Based on Your Spreadsheet Structure

### Locations Tracked:
1. **Lungi** - Security guards and expenses
2. **Newton** - Security guards and expenses
3. **Campbell Street** (Barri Investment) - Security guards
4. **Calaba Town** - Security guards
5. **Rogers & Team** - Security guards

### Expense Categories:
1. **Salaries** - By location and guard
2. **Water Costs** - By location (bundles × unit cost)
3. **Fuel Costs** - By person/vehicle (quantity × unit cost)

### Key Features Needed:

#### 1. **Staff Management** ✅ (Already Built)
- Manage security guards
- Assign to locations
- Track salaries by location
- Guard photos and documents

#### 2. **Location-Based Salary Tracking** 🔥 (HIGH PRIORITY)
- Track salaries by location (Lungi, Newton, etc.)
- Monthly salary breakdowns
- Supervisor vs Guard salary differentiation
- Total calculations per location

#### 3. **Invoice Management** 🔥 (HIGH PRIORITY)
- Create invoices by location
- Link to clients and contracts
- Track invoice status
- Location-based billing

#### 4. **BOQ/Payment Requests** 🔥 (HIGH PRIORITY)
- Create Bill of Quantities
- Track payment requests
- Link to locations and contracts
- Approval workflow

#### 5. **Expense Tracking** 🔥 (HIGH PRIORITY)
- Track expenses by category:
  - Salaries (by location)
  - Water costs (by location)
  - Fuel costs (by person/vehicle)
- Monthly expense summaries
- Total calculations

#### 6. **Document Management** 🔥 (HIGH PRIORITY)
- Upload contracts
- Store employee photos
- Document categories (contracts, IDs, certificates)
- Link documents to employees, clients, contracts

#### 7. **Client Management** 🔥 (HIGH PRIORITY)
- Manage clients
- Track locations (Lungi, Newton, Campbell Street, etc.)
- Client contact information
- Link to contracts and invoices

#### 8. **Contract Management** 🔥 (HIGH PRIORITY)
- Create security service contracts
- Link to clients and locations
- Contract terms and dates
- Document storage

---

## 💰 Currency Support

- **NLe** (Sierra Leonean Leone) - Primary currency
- **USD** (US Dollar) - Optional

---

## 📋 MVP Screens to Build

### Priority 1 (Core Operations):
1. ✅ **Employee Management** - DONE
2. ✅ **Attendance Tracking** - DONE
3. 🔥 **Client Management** - Build next
4. 🔥 **Contract Management** - Build next
5. 🔥 **Invoice Management** - Build next
6. 🔥 **BOQ/Payment Requests** - Build next
7. 🔥 **Expense Tracking** - Build next
8. 🔥 **Document Management** - Build next

### Priority 2 (Supporting Features):
9. **Location Management** - Manage locations (Lungi, Newton, etc.)
10. **Salary Breakdown** - Monthly salary tracking by location
11. **Reports** - Expense reports, salary reports

---

## 🗄️ Database Structure Needed

### Additional Tables:
1. **locations** - Track locations (Lungi, Newton, Campbell Street, etc.)
2. **expenses** - Track expenses (salaries, water, fuel)
3. **expense_categories** - Categories (salary, water, fuel)
4. **boqs** - Bill of Quantities/Payment Requests
5. **documents** - Store documents and photos
6. **employee_locations** - Link employees to locations

---

## 🎯 MVP Success Criteria

A security company admin should be able to:
- ✅ Manage security guards and assign to locations
- ✅ Track attendance by location
- ✅ Create and manage clients
- ✅ Create contracts linked to clients and locations
- ✅ Generate invoices by location
- ✅ Create BOQs/Payment Requests
- ✅ Track expenses (salaries, water, fuel) by location
- ✅ Upload and store documents (contracts, photos)
- ✅ View monthly summaries (like your spreadsheet)
- ✅ Use NLe as currency

---

## 🚀 Next Steps

1. **Add Currency Support** - NLe option in settings ✅
2. **Build Client Management** - Manage clients and locations
3. **Build Contract Management** - Security service contracts
4. **Build Invoice Management** - Location-based invoicing
5. **Build BOQ Management** - Payment requests
6. **Build Expense Tracking** - Salaries, water, fuel by location
7. **Build Document Management** - Upload/store documents
