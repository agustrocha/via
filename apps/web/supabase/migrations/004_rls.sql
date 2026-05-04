-- Row Level Security
-- Principio: admin y operator ven y modifican todo. driver solo ve sus servicios asignados.

ALTER TABLE profiles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE drivers        ENABLE ROW LEVEL SECURITY;
ALTER TABLE services       ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_stops  ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents      ENABLE ROW LEVEL SECURITY;

-- Helper: obtiene el rol del usuario autenticado
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ── Profiles ────────────────────────────────────────────────────────────────

CREATE POLICY "users_read_own_profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "staff_read_all_profiles"
  ON profiles FOR SELECT
  USING (get_user_role() IN ('admin', 'operator'));

CREATE POLICY "admin_manage_profiles"
  ON profiles FOR ALL
  USING (get_user_role() = 'admin')
  WITH CHECK (get_user_role() = 'admin');

-- ── Vehicles ────────────────────────────────────────────────────────────────

CREATE POLICY "staff_read_vehicles"
  ON vehicles FOR SELECT
  USING (get_user_role() IN ('admin', 'operator', 'driver'));

CREATE POLICY "staff_manage_vehicles"
  ON vehicles FOR ALL
  USING (get_user_role() IN ('admin', 'operator'))
  WITH CHECK (get_user_role() IN ('admin', 'operator'));

-- ── Drivers ─────────────────────────────────────────────────────────────────

CREATE POLICY "staff_read_drivers"
  ON drivers FOR SELECT
  USING (get_user_role() IN ('admin', 'operator', 'driver'));

CREATE POLICY "staff_manage_drivers"
  ON drivers FOR ALL
  USING (get_user_role() IN ('admin', 'operator'))
  WITH CHECK (get_user_role() IN ('admin', 'operator'));

-- ── Services ────────────────────────────────────────────────────────────────

CREATE POLICY "staff_read_services"
  ON services FOR SELECT
  USING (get_user_role() IN ('admin', 'operator'));

CREATE POLICY "driver_read_assigned_services"
  ON services FOR SELECT
  USING (
    get_user_role() = 'driver'
    AND id IN (
      SELECT service_id FROM assignments
      WHERE driver_id = (SELECT id FROM drivers WHERE email = auth.email())
    )
  );

CREATE POLICY "staff_manage_services"
  ON services FOR ALL
  USING (get_user_role() IN ('admin', 'operator'))
  WITH CHECK (get_user_role() IN ('admin', 'operator'));

-- ── Service stops ────────────────────────────────────────────────────────────

CREATE POLICY "staff_manage_stops"
  ON service_stops FOR ALL
  USING (get_user_role() IN ('admin', 'operator'))
  WITH CHECK (get_user_role() IN ('admin', 'operator'));

CREATE POLICY "driver_read_stops"
  ON service_stops FOR SELECT
  USING (
    get_user_role() = 'driver'
    AND service_id IN (
      SELECT service_id FROM assignments
      WHERE driver_id = (SELECT id FROM drivers WHERE email = auth.email())
    )
  );

-- ── Assignments ──────────────────────────────────────────────────────────────

CREATE POLICY "staff_manage_assignments"
  ON assignments FOR ALL
  USING (get_user_role() IN ('admin', 'operator'))
  WITH CHECK (get_user_role() IN ('admin', 'operator'));

CREATE POLICY "driver_read_own_assignments"
  ON assignments FOR SELECT
  USING (
    get_user_role() = 'driver'
    AND driver_id = (SELECT id FROM drivers WHERE email = auth.email())
  );

-- ── Service events ───────────────────────────────────────────────────────────

CREATE POLICY "staff_manage_events"
  ON service_events FOR ALL
  USING (get_user_role() IN ('admin', 'operator'))
  WITH CHECK (get_user_role() IN ('admin', 'operator'));

CREATE POLICY "driver_insert_events"
  ON service_events FOR INSERT
  WITH CHECK (get_user_role() = 'driver' AND actor_type = 'driver');

CREATE POLICY "driver_read_events"
  ON service_events FOR SELECT
  USING (
    get_user_role() = 'driver'
    AND service_id IN (
      SELECT service_id FROM assignments
      WHERE driver_id = (SELECT id FROM drivers WHERE email = auth.email())
    )
  );

-- ── Incidents ────────────────────────────────────────────────────────────────

CREATE POLICY "staff_manage_incidents"
  ON incidents FOR ALL
  USING (get_user_role() IN ('admin', 'operator'))
  WITH CHECK (get_user_role() IN ('admin', 'operator'));

CREATE POLICY "driver_read_own_incidents"
  ON incidents FOR SELECT
  USING (
    get_user_role() = 'driver'
    AND driver_id = (SELECT id FROM drivers WHERE email = auth.email())
  );
