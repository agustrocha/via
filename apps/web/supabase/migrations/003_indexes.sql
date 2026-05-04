-- Índices para las consultas más frecuentes en la app de operaciones

-- Servicios: filtros por fecha, estado y agencia son las consultas más comunes
CREATE INDEX idx_services_status         ON services (status);
CREATE INDEX idx_services_pickup_date    ON services (pickup_datetime);
CREATE INDEX idx_services_pickup_status  ON services (pickup_datetime, status);
CREATE INDEX idx_services_agency         ON services (agency_name) WHERE agency_name IS NOT NULL;

-- Asignaciones: búsqueda por conductor y vehículo (para detección de conflictos)
CREATE INDEX idx_assignments_vehicle_id  ON assignments (vehicle_id);
CREATE INDEX idx_assignments_driver_id   ON assignments (driver_id);

-- Paradas: siempre se cargan por servicio, ordenadas
CREATE INDEX idx_service_stops_service   ON service_stops (service_id, "order");

-- Eventos: siempre se cargan por servicio, más recientes primero
CREATE INDEX idx_service_events_service  ON service_events (service_id, created_at DESC);

-- Incidencias: filtros por estado y por servicio
CREATE INDEX idx_incidents_service_id    ON incidents (service_id);
CREATE INDEX idx_incidents_status        ON incidents (status);
CREATE INDEX idx_incidents_driver_id     ON incidents (driver_id) WHERE driver_id IS NOT NULL;
