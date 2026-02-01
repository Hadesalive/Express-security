-- Security Guard Management Schema
-- This adds the necessary tables for client locations and guard assignments

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- =====================================================
-- CLIENT LOCATIONS TABLE
-- =====================================================
-- Stores multiple locations/sites for each client
CREATE TABLE IF NOT EXISTS public.client_locations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  location_code VARCHAR(50),
  location_name VARCHAR(255) NOT NULL,
  address TEXT,
  contact_person VARCHAR(100),
  contact_phone VARCHAR(50),
  gps_coordinates JSONB, -- {lat, lng}
  location_type VARCHAR(50), -- branch, warehouse, office, construction_site, etc.
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for client_locations
CREATE INDEX IF NOT EXISTS idx_client_locations_org_id ON public.client_locations(org_id);
CREATE INDEX IF NOT EXISTS idx_client_locations_client_id ON public.client_locations(client_id);
CREATE INDEX IF NOT EXISTS idx_client_locations_status ON public.client_locations(status);

-- =====================================================
-- GUARD ASSIGNMENTS TABLE
-- =====================================================
-- Assigns guards to client locations with schedules
CREATE TABLE IF NOT EXISTS public.guard_assignments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES public.client_locations(id) ON DELETE CASCADE,
  assignment_code VARCHAR(50),
  position VARCHAR(100), -- Security Guard, Supervisor, Patrol Officer, etc.
  start_date DATE NOT NULL,
  end_date DATE, -- NULL means ongoing
  
  -- Schedule Information
  schedule_type VARCHAR(20) DEFAULT 'fixed' CHECK (schedule_type IN ('fixed', 'rotating', 'on_call')),
  work_days VARCHAR(50), -- "Mon,Tue,Wed,Thu,Fri" or "Mon-Fri" or "Mon,Wed,Fri"
  shift_start_time TIME, -- e.g., 08:00
  shift_end_time TIME, -- e.g., 16:00
  hours_per_day DECIMAL(4,2), -- 8.00
  hours_per_week DECIMAL(5,2), -- 40.00
  
  -- Pay Information
  hourly_rate DECIMAL(10,2),
  daily_rate DECIMAL(10,2),
  monthly_rate DECIMAL(10,2),
  
  -- Status
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'suspended', 'cancelled')),
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  
  -- Ensure no overlapping active assignments for the same employee
  CONSTRAINT no_overlapping_assignments EXCLUDE USING gist (
    employee_id WITH =,
    daterange(start_date, COALESCE(end_date, '9999-12-31'::date), '[]') WITH &&
  ) WHERE (status = 'active')
);

-- Indexes for guard_assignments
CREATE INDEX IF NOT EXISTS idx_guard_assignments_org_id ON public.guard_assignments(org_id);
CREATE INDEX IF NOT EXISTS idx_guard_assignments_employee_id ON public.guard_assignments(employee_id);
CREATE INDEX IF NOT EXISTS idx_guard_assignments_client_id ON public.guard_assignments(client_id);
CREATE INDEX IF NOT EXISTS idx_guard_assignments_location_id ON public.guard_assignments(location_id);
CREATE INDEX IF NOT EXISTS idx_guard_assignments_status ON public.guard_assignments(status);
CREATE INDEX IF NOT EXISTS idx_guard_assignments_dates ON public.guard_assignments(start_date, end_date);

-- =====================================================
-- SHIFT SCHEDULES TABLE (Optional - for complex schedules)
-- =====================================================
-- For rotating shifts or complex schedule patterns
CREATE TABLE IF NOT EXISTS public.shift_schedules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  assignment_id UUID NOT NULL REFERENCES public.guard_assignments(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday, 6=Saturday
  shift_start_time TIME NOT NULL,
  shift_end_time TIME NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for shift_schedules
CREATE INDEX IF NOT EXISTS idx_shift_schedules_assignment_id ON public.shift_schedules(assignment_id);
CREATE INDEX IF NOT EXISTS idx_shift_schedules_day ON public.shift_schedules(day_of_week);

-- =====================================================
-- UPDATE ATTENDANCE TABLE
-- =====================================================
-- Add assignment_id foreign key if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance' AND column_name = 'assignment_id'
  ) THEN
    ALTER TABLE public.attendance 
    ADD COLUMN assignment_id UUID REFERENCES public.guard_assignments(id) ON DELETE SET NULL;
    
    CREATE INDEX IF NOT EXISTS idx_attendance_assignment_id ON public.attendance(assignment_id);
  END IF;
END $$;

-- =====================================================
-- HELPER VIEWS
-- =====================================================

-- View: Active Guard Assignments with Details
CREATE OR REPLACE VIEW public.v_active_assignments AS
SELECT 
  ga.id,
  ga.org_id,
  ga.assignment_code,
  ga.employee_id,
  e.first_name || ' ' || e.last_name AS guard_name,
  e.employee_id AS guard_employee_id,
  e.phone AS guard_phone,
  ga.client_id,
  c.name AS client_name,
  ga.location_id,
  cl.location_name,
  cl.address AS location_address,
  ga.position,
  ga.start_date,
  ga.end_date,
  ga.work_days,
  ga.shift_start_time,
  ga.shift_end_time,
  ga.hours_per_day,
  ga.status,
  ga.created_at
FROM public.guard_assignments ga
JOIN public.employees e ON ga.employee_id = e.id
JOIN public.clients c ON ga.client_id = c.id
JOIN public.client_locations cl ON ga.location_id = cl.id
WHERE ga.status = 'active';

-- View: Client Locations with Guard Count
CREATE OR REPLACE VIEW public.v_client_locations_summary AS
SELECT 
  cl.id,
  cl.org_id,
  cl.client_id,
  c.name AS client_name,
  cl.location_code,
  cl.location_name,
  cl.address,
  cl.status,
  COUNT(ga.id) FILTER (WHERE ga.status = 'active') AS active_guards_count,
  cl.created_at
FROM public.client_locations cl
JOIN public.clients c ON cl.client_id = c.id
LEFT JOIN public.guard_assignments ga ON cl.id = ga.location_id
GROUP BY cl.id, cl.org_id, cl.client_id, c.name, cl.location_code, 
         cl.location_name, cl.address, cl.status, cl.created_at;

-- =====================================================
-- COMMENTS FOR DOCUMENTATION
-- =====================================================
COMMENT ON TABLE public.client_locations IS 'Stores multiple locations/sites for each client where guards are assigned';
COMMENT ON TABLE public.guard_assignments IS 'Assigns security guards to client locations with schedules and rates';
COMMENT ON TABLE public.shift_schedules IS 'Detailed shift schedules for rotating or complex guard assignments';
COMMENT ON VIEW public.v_active_assignments IS 'Active guard assignments with full details for easy querying';
COMMENT ON VIEW public.v_client_locations_summary IS 'Client locations with count of active guards assigned';

-- =====================================================
-- SAMPLE DATA (Optional - for testing)
-- =====================================================
-- Uncomment to insert sample data

/*
-- Sample: Add a client location
INSERT INTO public.client_locations (org_id, client_id, location_code, location_name, address, status)
VALUES (
  'your-org-id',
  'your-client-id',
  'LOC-001',
  'Main Branch',
  '123 Main St, Freetown',
  'active'
);

-- Sample: Assign a guard to a location
INSERT INTO public.guard_assignments (
  org_id, employee_id, client_id, location_id, 
  assignment_code, position, start_date, 
  work_days, shift_start_time, shift_end_time, 
  hours_per_day, daily_rate, status
)
VALUES (
  'your-org-id',
  'your-employee-id',
  'your-client-id',
  'your-location-id',
  'ASSIGN-001',
  'Security Guard',
  CURRENT_DATE,
  'Mon,Tue,Wed,Thu,Fri',
  '08:00',
  '16:00',
  8.00,
  50000.00,
  'active'
);
*/
