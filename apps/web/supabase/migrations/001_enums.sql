-- Enums del dominio de viaOperations
-- Todos los cambios de enum requieren una nueva migración (no ALTER TYPE … ADD VALUE en producción sin cuidado).

CREATE TYPE service_type AS ENUM (
  'airport_transfer',
  'private_transfer',
  'shuttle',
  'excursion',
  'school_transport',
  'other'
);

CREATE TYPE service_status AS ENUM (
  'draft',
  'pending_assignment',
  'assigned',
  'driver_notified',
  'on_the_way',
  'arrived_pickup',
  'passenger_on_board',
  'completed',
  'cancelled',
  'no_show',
  'incident'
);

CREATE TYPE vehicle_type AS ENUM ('sedan', 'van', 'minibus', 'bus', 'other');
CREATE TYPE vehicle_status AS ENUM ('available', 'unavailable', 'maintenance', 'assigned');

CREATE TYPE driver_status AS ENUM ('available', 'unavailable', 'on_service', 'inactive');

CREATE TYPE incident_type AS ENUM (
  'no_show', 'accident', 'breakdown', 'delay', 'complaint', 'other'
);
CREATE TYPE incident_severity AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE incident_status   AS ENUM ('open', 'in_review', 'resolved', 'closed');

CREATE TYPE user_role      AS ENUM ('admin', 'operator', 'driver');
CREATE TYPE stop_type      AS ENUM ('pickup', 'dropoff', 'waypoint');
CREATE TYPE event_actor    AS ENUM ('operator', 'driver', 'system');
