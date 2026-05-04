-- Tablas principales de viaOperations

-- Secuencia para el código legible de servicios (S-2841, S-2842, …)
CREATE SEQUENCE service_code_seq START 2841;

-- ── Profiles (extiende auth.users de Supabase) ──────────────────────────────
CREATE TABLE profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT NOT NULL,
  full_name  TEXT,
  role       user_role NOT NULL DEFAULT 'operator',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Vehículos ────────────────────────────────────────────────────────────────
CREATE TABLE vehicles (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  plate                TEXT        NOT NULL UNIQUE,
  name                 TEXT        NOT NULL,
  type                 vehicle_type NOT NULL,
  capacity             INT         NOT NULL CHECK (capacity > 0),
  status               vehicle_status NOT NULL DEFAULT 'available',
  provider             TEXT,
  external_provider_id TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Conductores ──────────────────────────────────────────────────────────────
CREATE TABLE drivers (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT        NOT NULL,
  last_name  TEXT        NOT NULL,
  phone      TEXT        NOT NULL,
  email      TEXT        UNIQUE,
  status     driver_status NOT NULL DEFAULT 'available',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Servicios ────────────────────────────────────────────────────────────────
CREATE TABLE services (
  id                     UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  code                   TEXT           NOT NULL UNIQUE
                           DEFAULT ('S-' || nextval('service_code_seq')::TEXT),
  type                   service_type   NOT NULL,
  status                 service_status NOT NULL DEFAULT 'draft',
  pickup_datetime        TIMESTAMPTZ    NOT NULL,
  estimated_end_datetime TIMESTAMPTZ,
  origin                 TEXT           NOT NULL,
  destination            TEXT           NOT NULL,
  passenger_count        INT            NOT NULL CHECK (passenger_count > 0),
  flight_number          TEXT,
  agency_name            TEXT,
  customer_name          TEXT,
  notes                  TEXT,
  created_at             TIMESTAMPTZ    NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ    NOT NULL DEFAULT now(),
  cancelled_at           TIMESTAMPTZ
);

-- ── Paradas de servicio ──────────────────────────────────────────────────────
CREATE TABLE service_stops (
  id                 UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id         UUID      NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  "order"            INT       NOT NULL,
  type               stop_type NOT NULL,
  address            TEXT      NOT NULL,
  scheduled_datetime TIMESTAMPTZ NOT NULL,
  actual_datetime    TIMESTAMPTZ,
  passenger_count    INT       NOT NULL DEFAULT 0,
  notes              TEXT,
  UNIQUE (service_id, "order")
);

-- ── Asignaciones ─────────────────────────────────────────────────────────────
CREATE TABLE assignments (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id  UUID        NOT NULL UNIQUE REFERENCES services(id) ON DELETE CASCADE,
  vehicle_id  UUID        NOT NULL REFERENCES vehicles(id),
  driver_id   UUID        NOT NULL REFERENCES drivers(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  assigned_by UUID        NOT NULL REFERENCES profiles(id)
);

-- ── Eventos de servicio (log auditable) ─────────────────────────────────────
CREATE TABLE service_events (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID        NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  type       TEXT        NOT NULL,
  actor_type event_actor NOT NULL,
  actor_id   UUID,
  metadata   JSONB       NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Incidencias ──────────────────────────────────────────────────────────────
CREATE TABLE incidents (
  id          UUID              PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id  UUID              NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  driver_id   UUID              REFERENCES drivers(id),
  vehicle_id  UUID              REFERENCES vehicles(id),
  type        incident_type     NOT NULL,
  severity    incident_severity NOT NULL DEFAULT 'medium',
  status      incident_status   NOT NULL DEFAULT 'open',
  description TEXT              NOT NULL,
  created_at  TIMESTAMPTZ       NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

-- ── Trigger: updated_at automático ──────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER vehicles_updated_at
  BEFORE UPDATE ON vehicles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER drivers_updated_at
  BEFORE UPDATE ON drivers
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Trigger: perfil automático al registrar usuario ──────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'operator');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
