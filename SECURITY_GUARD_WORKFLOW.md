# Security Guard Management Workflow

## 🎯 Overview
This document explains the complete workflow for managing security guards, client locations, and assignments in the system.

---

## 📊 Database Structure

```
┌─────────────────┐
│   CLIENTS       │
│ (Businesses)    │
└────────┬────────┘
         │ 1:N
         ↓
┌─────────────────┐
│ CLIENT_LOCATIONS│
│ (Sites/Buildings│
└────────┬────────┘
         │ 1:N
         ↓
┌─────────────────┐
│GUARD_ASSIGNMENTS│
│ (Guards + Sched)│
└────────┬────────┘
         │ 1:N
         ↓
┌─────────────────┐
│   ATTENDANCE    │
│ (Daily Tracking)│
└─────────────────┘
```

---

## 🔄 Workflow Steps

### **Step 1: Set Up Clients**
- Add businesses that need security services
- Store basic contact information
- Example: "ABC Bank", "XYZ Shopping Mall"

### **Step 2: Add Client Locations**
- For each client, add their sites/buildings
- Store address, GPS coordinates, contact person
- Example: 
  - ABC Bank → "Main Branch", "Lungi Branch"
  - XYZ Mall → "North Entrance", "South Entrance"

### **Step 3: Assign Guards to Locations**
- Select a security guard (employee)
- Select client and location
- Set schedule:
  - Work days (Mon-Fri, or specific days)
  - Shift times (8:00 AM - 4:00 PM)
  - Hourly/Daily/Monthly rate
- Set start date (and optional end date)

### **Step 4: Track Attendance**
- Supervisor logs daily attendance
- Based on guard's assignment schedule
- Records:
  - Date
  - Check-in/Check-out times
  - Status (Present, Absent, Late, Half Day)
  - Total hours worked
  - Links to assignment

### **Step 5: Generate Reports**
- View attendance by:
  - Guard
  - Client
  - Location
  - Date range
- Calculate:
  - Total hours worked
  - Payment due
  - Attendance rate

---

## 📱 App Screens

### **Clients Module**
1. **Client List Screen** - View all clients
2. **Client Details Screen** - View client info and locations
3. **Client Form Screen** - Add/Edit client
4. **Location Form Screen** - Add/Edit client location

### **Assignments Module**
5. **Assignments List Screen** - View all guard assignments
6. **Assignment Form Screen** - Assign guard to location
7. **Assignment Details Screen** - View assignment details

### **Attendance Module** (Redesigned)
8. **Attendance Logger Screen** - Daily attendance logging for all guards
9. **Attendance Reports Screen** - View and export reports

---

## 🗃️ Database Tables

### **client_locations**
Stores multiple sites for each client

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| org_id | UUID | Organization |
| client_id | UUID | Client reference |
| location_code | VARCHAR | Unique code |
| location_name | VARCHAR | Site name |
| address | TEXT | Full address |
| gps_coordinates | JSONB | {lat, lng} |
| status | VARCHAR | active/inactive |

### **guard_assignments**
Assigns guards to locations with schedules

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| org_id | UUID | Organization |
| employee_id | UUID | Guard reference |
| client_id | UUID | Client reference |
| location_id | UUID | Location reference |
| position | VARCHAR | Security Guard, Supervisor, etc. |
| start_date | DATE | Assignment start |
| end_date | DATE | Assignment end (NULL = ongoing) |
| work_days | VARCHAR | "Mon,Tue,Wed,Thu,Fri" |
| shift_start_time | TIME | e.g., 08:00 |
| shift_end_time | TIME | e.g., 16:00 |
| hours_per_day | DECIMAL | 8.00 |
| daily_rate | DECIMAL | Payment rate |
| status | VARCHAR | active/completed/suspended |

### **attendance** (Updated)
Now links to assignments

| Field | Type | Description |
|-------|------|-------------|
| assignment_id | UUID | Assignment reference (NEW) |
| employee_id | UUID | Guard reference |
| client_id | UUID | Client reference |
| date | DATE | Attendance date |
| check_in_time | TIMESTAMP | Check-in time |
| check_out_time | TIMESTAMP | Check-out time |
| total_hours | DECIMAL | Hours worked |
| status | VARCHAR | present/absent/late |

---

## 🚀 Next Steps

1. **Run the SQL schema** (`SECURITY_GUARD_SCHEMA.sql`)
2. **Build Client screens** (List, Details, Form)
3. **Build Location screens** (Add/Edit locations for clients)
4. **Build Assignment screens** (Assign guards to locations)
5. **Redesign Attendance screen** (Supervisor-friendly logging)
6. **Build Reports screen** (Attendance reports and exports)

---

## 📝 Example Scenario

**ABC Bank** needs security at 2 branches:

1. **Create Client**: ABC Bank
2. **Add Locations**:
   - Main Branch (Freetown)
   - Lungi Branch (Lungi)
3. **Assign Guards**:
   - John Doe → Main Branch (Mon-Fri, 8AM-4PM)
   - Jane Smith → Lungi Branch (Mon-Fri, 8AM-4PM)
4. **Log Attendance**:
   - Supervisor marks John as "Present" on Jan 30
   - System records 8 hours for John at Main Branch
5. **View Reports**:
   - ABC Bank's monthly attendance
   - John's total hours worked
   - Payment calculations

---

## ✅ Benefits

- ✅ Clear assignment tracking
- ✅ Automated schedule management
- ✅ Easy attendance logging
- ✅ Accurate payment calculations
- ✅ Client-specific reporting
- ✅ Location-based analytics
