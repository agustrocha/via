# viaOperations — Guía del proyecto para Claude

## Qué es esto

Plataforma de gestión operativa de transporte discrecional para Sierra y González (empresa real,
nombre ficticio en el código: "Vía Operations"). Usan la plataforma para gestionar entre 100-200
servicios/día con 30-60 conductores, principalmente transfers aeropuerto, disposiciones, grupos
y excursiones en Mallorca.

El prototipo de diseño validado por el cliente está en `viaOperations/` (HTML/CSS/JS puro) — es la
fuente de verdad visual. NO modificar ese directorio. Todo lo que se construye en `apps/web/` debe
parecerse lo más posible a ese prototipo.

## Por qué lo estamos construyendo así

El cliente necesita una arquitectura profesional que:
1. Esté desacoplada de Supabase — pueda migrar a un backend propio en el futuro
2. Esté lista para integrar Webfleet (GPS/telemática) cuando estén listos
3. Soporte control de acceso por rol (admin, operador, conductor)
4. Pueda manejar el caso de uso clave: **retrasos en cadena** — un servicio retrasado
   que impacta al siguiente del mismo conductor

Por eso la arquitectura es:
```
domain/         → tipos puros + reglas de negocio (sin dependencias externas)
infrastructure/ → repositorios que hablan con Supabase (intercambiables)
features/       → UI por feature (componentes, hooks, schemas)
shared/         → UI genérica reutilizable
```

## Stack técnico

- **Framework:** Next.js 15 + React 19, App Router, TypeScript strict
- **Base de datos:** Supabase (PostgreSQL + RLS) — proyecto `awlciqwehsjxqztfpzdn`, eu-west-2
- **Server state:** TanStack Query v5
- **UI state:** Redux Toolkit (tema, densidad, selección)
- **Forms:** React Hook Form + Zod
- **Estilos:** Tailwind CSS con tokens OKLCH del prototipo (`globals.css`)
- **Componentes:** Radix UI primitivos + CVA + propios — **sin shadcn/ui**
- **Tipografía:** Inter (UI) + JetBrains Mono (datos/horarios)
- **Monorepo:** pnpm + Turborepo

## Restricciones importantes

- **NUNCA añadir `--turbopack`** al script `dev`. Causa bug de hidratación confirmado.
  Siempre arrancar con `pnpm dev` desde la raíz (usa webpack).
- No hacer fetch a Supabase desde componentes. Todo acceso a datos va a través de
  repositorios en `infrastructure/repositories/`.
- No usar shadcn/ui. El sistema de diseño es propio.
- Respetar los tokens OKLCH del prototipo. Están mapeados en `tailwind.config.ts`.
- El dark mode usa `data-theme="dark"` en `<html>`, NO la clase `.dark` de Tailwind.

## Sistema de diseño

Cinco tonos semánticos (variables CSS en `globals.css`):
| Token | Color | Uso |
|-------|-------|-----|
| `ok` | Verde | Completado, en curso, sin problemas |
| `warn` | Ámbar | Retraso, riesgo bajo/medio, sin asignar |
| `crit` | Rojo | Incidencia, riesgo alto, cancelado |
| `info` / `accent` | Azul | Asignado, en ruta, info neutral |
| `violet` | Violeta | Sin asignar (badge específico) |

Densidad via CSS custom properties: `regular` / `compact` / `dense`.
Clase `row-accent-{ok|warn|crit}`: franja izquierda de 2px en filas de tabla para indicar tono.

## Dominio — estados de un servicio

```
draft → pending_assignment → assigned → driver_notified
    → on_the_way → arrived_pickup → passenger_on_board → completed
    → cancelled (desde casi cualquier estado)
    → no_show (desde arrived_pickup)
    → incident (desde on_the_way, arrived_pickup, passenger_on_board)
```

Reglas de riesgo (`service-rules.ts`):
- `high`: < 30 min hasta recogida y no está en ruta, o ya pasó la hora
- `medium`: < 60 min
- `low`: < 120 min

---

## Features de la aplicación

### ✅ Implementado

#### Infraestructura y autenticación
- [x] Monorepo pnpm + Turborepo
- [x] Next.js 15 App Router con TypeScript strict
- [x] Supabase configurado (URL, anon key, service role key en `.env.local`)
- [x] 4 migraciones aplicadas en producción (enums, tablas, índices, RLS)
- [x] `database.types.ts` generado del schema real
- [x] Auth con Supabase (login, callback OAuth, sesión)
- [x] Usuario admin: `agustrocha5@gmail.com`
- [x] Layout con sidebar de navegación y topbar con reloj live

#### Pantalla Dashboard / Hoy
- [x] Saludo personalizado con hora del día y conteo de servicios
- [x] Banner de alerta crítica cuando hay servicios en riesgo
- [x] 5 KPIs: En curso / Próximas 3h / Sin asignar / Incidencias / Completados
- [x] Sección "Ahora mismo" con barra de progreso por servicio (verde/ámbar según riesgo)
- [x] Tabla "Próximos servicios" con Cliente, Pax, countdown "en Xm" y chips de asignación
- [x] Feed "Actividad en directo" (eventos de hoy desde `service_events`)
- [x] Panel "Recursos": breakdown de conductores y vehículos por estado

#### Pantalla Servicios (lista)
- [x] Sidebar con vistas guardadas (Todos / En curso / Sin asignar / Atención requerida)
- [x] Sidebar: agrupación "Por cliente" (top 5 agencias con conteo, clickable)
- [x] Sidebar: agrupación "Por tipo" (todos los tipos del día, clickable)
- [x] Toolbar: fecha (date picker funcional), filtros Estado/Tipo (dropdowns Radix), Hora (sort)
- [x] Toolbar en modo bulk: "Asignar lote" (BulkAssignModal), "Cancelar" (ConfirmDialog)
- [x] Tabla con columnas: Checkbox, Hora, ID, Tipo, Recogida→Destino, **Cliente**, Pax, Conductor, Vehículo, Estado, Acciones
- [x] Checkboxes con estado indeterminate para selección múltiple
- [x] Columna Estado con `AlertTriangle` ámbar para servicios en riesgo
- [x] Row accent: rojo para `incident`, ámbar para riesgo medium/high
- [x] Acciones hover por fila: Editar, Llamar, Más opciones
- [x] Chips de conductor y vehículo con acción "Asignar" si están vacíos
- [x] Ordenación por columna Hora (header clicable, asc/desc)

#### Pantalla Detalle de servicio
- [x] Breadcrumb de navegación
- [x] Header con ID, tipo, estado, retraso
- [x] Alerta de riesgo en cadena (cuando hay `delayCascade`)
- [x] Paradas (pickup → dropoff) con cronología visual
- [x] Timeline de eventos auditables
- [x] Rail derecho: conductor, vehículo (con barra de combustible), cliente
- [x] Acciones: Marcar completado, Reportar incidencia, Reasignar, Cancelar

#### CRUD de servicios
- [x] Formulario de creación (`/services/new`)
- [x] Formulario de edición (`/services/[id]/edit`)
- [x] Validación con Zod
- [x] Máquina de estados con transiciones por rol
- [x] Modal de asignación rápida (QuickAssignModal) con sugerencias
- [x] Detección de conflictos de asignación

#### Conductores y vehículos
- [x] Página de listado de conductores (`/drivers`)
- [x] Modal de creación/edición de conductor
- [x] Página de listado de vehículos (`/vehicles`)
- [x] Modal de creación/edición de vehículo

#### Incidencias
- [x] Listado de incidencias (`/incidents`)
- [x] Modal de reporte de incidencia (desde detalle de servicio)

#### Mapa operativo
- [x] Página `/map` con provider abstracto (VehicleTrackingProvider)
- [x] Implementación mock para desarrollo
- [x] Placeholder de integración con Webfleet

#### Infraestructura de datos
- [x] `fetchRecentActivity` — query de eventos recientes para el feed del dashboard
- [x] Hook `useRecentActivity`
- [x] Tests unitarios de dominio (Vitest): `service-status`, `assignment-rules`, `service-rules`

---

### 🔲 Pendiente

#### Planning / Timeline (Gantt)
- [x] Pantalla `/planning` — vista timeline tipo Gantt con lanes por conductor
- [x] Eje de horas (06:00–22:00), 2px/min, scroll horizontal
- [x] Bloques de servicio con color por estado/riesgo, hover con tooltip
- [x] Lane "Sin asignar" en violeta
- [x] Línea NOW en rojo con hora
- [x] Drag para mover servicio entre conductores (reasignar): con vehículo → silencioso, sin vehículo → QuickAssignModal
- [ ] Toolbar: día / 3 días / semana, vista "Por conductor"

#### Notificaciones en tiempo real
- [x] Supabase Realtime en dashboard — hook `useRealtimeDashboard` suscrito a `services`, `service_events`, `assignments`, `incidents`; invalida TanStack Query en cada cambio; indicador visual (dot animado, hora de último update, contador de eventos)
- [ ] Push notifications al conductor cuando se le asigna un servicio
- [ ] Alerta sonora/visual cuando aparece un nuevo riesgo en cadena

#### Bulk actions (acciones en lote)
- [x] "Asignar lote" — BulkAssignModal con barra de progreso
- [x] "Cancelar" — cancelar con ConfirmDialog + llamadas paralelas
- [ ] "Reasignar" — cambiar asignación de los servicios seleccionados

#### Integración Webfleet (GPS)
- [ ] Implementar `WebfleetProvider` (actualmente placeholder que lanza error)
- [ ] Variables de entorno: `WEBFLEET_API_KEY`, `WEBFLEET_ACCOUNT`, `WEBFLEET_USERNAME`
- [ ] `getVehicleLocations()`, `getVehicleLocation()`, `syncVehicleLocations()`
- [ ] Sincronización periódica con la tabla `vehicles`
- [ ] Mostrar delay real (en minutos) en la columna Estado de la tabla
- [ ] Mostrar delay en badge "+Xm" en la tabla de servicios (actualmente solo hay icono de riesgo)

#### Mapa operativo (mejorar)
- [ ] Integrar mapa real (Mapbox o Leaflet) en lugar del SVG esquemático
- [ ] Pins en tiempo real con posición GPS de Webfleet
- [ ] Tarjeta flotante del servicio seleccionado con ETA actualizada
- [ ] Filtros de capa: En ruta / En recogida / En curso / Disponibles

#### Exportación y reportes
- [ ] Exportar servicios del día a PDF (resumen operativo)
- [ ] Exportar a Excel/CSV para facturación
- [ ] Informe diario por agencia (servicios, horas, incidencias)

#### Mejoras de UX
- [x] Filtro de fecha funcional en toolbar de Servicios
- [x] Filtros "Estado" y "Tipo" en toolbar de Servicios (dropdowns Radix)
- [x] Ordenación de columnas en tabla de servicios (columna Hora, header clicable)
- [x] Acciones "Asignar lote" y "Cancelar" en bulk actions
- [ ] Paginación o virtualización para listas largas (> 100 servicios)
- [x] Búsqueda global con `Cmd+K`

#### Pantalla Nueva
- [ ] Modal "Nuevo servicio" con tabs por tipo (Transfer, Disposición, Grupo, Excursión)
- [ ] Asignación rápida sugerida automáticamente (basada en disponibilidad + proximidad)
- [ ] Detección de conflictos en tiempo real mientras se rellena el formulario
- [ ] Atajo de teclado `N` para abrir el modal
- [ ] Plantillas de servicios frecuentes

#### Gestión de permisos y roles
- [ ] Interfaz diferenciada para rol "conductor" (solo ve sus servicios)
- [ ] Rol "operador" sin acceso a configuración de empresa
- [ ] Log de auditoría de cambios por usuario

#### Configuración
- [ ] Página de ajustes de empresa (nombre, logo, zona horaria)
- [ ] Gestión de usuarios y roles
- [ ] Configuración de tipos de servicio personalizados

---

## Historial de sesiones

### Sesión 1 (Apr 25, 2026)
Configuración inicial del monorepo. Stack técnico, sistema de diseño OKLCH, arquitectura
feature-first. Migraciones SQL (enums, tablas, índices, RLS). Supabase conectado.
Auth funcionando. Layout base (sidebar, topbar, reloj live). CRUD completo de servicios,
conductores, vehículos. Máquina de estados. Asignaciones con detección de conflictos.
Incidencias. Mapa operativo (mock). Tests de dominio.

### Sesión 2 (May 1, 2026)
Análisis del prototipo de diseño (bundle Claude Design exportado).
Gap analysis completo entre diseño y app. Implementado:
- Pantalla Servicios: sidebar con vistas/cliente/tipo, toolbar con bulk actions (UI),
  tabla con checkboxes + columna Cliente + indicador atRisk, filtrado client-side.
- Dashboard: saludo, banner de alerta crítica, 5 KPIs, barra de progreso en "Ahora mismo",
  tabla "Próximos" completa, feed "Actividad en directo", panel "Recursos".
- Infraestructura: `fetchRecentActivity`, hook `useRecentActivity`, tipo `ActivityEvent`.
- Fix crítico: conflicto de puertos Node.js (PID antiguo en 3000 con .next borrado).
  Síntoma: CSS no cargaba. Solución: matar todos los procesos Node + rm -rf .next + reiniciar.
- CLAUDE.md creado como documentación viva del proyecto.

### Sesión 3 (May 2, 2026)
Filtros y bulk actions en la pantalla de servicios. Pantalla Planning/Gantt. Implementado:
- Filtros funcionales en toolbar: dropdown "Estado" (Radix DropdownMenu), dropdown "Tipo",
  date picker real (input hidden + ref), botón "Hora" con sort asc/desc.
- Ordenación de columna "Hora" en ServiceTable: header clicable con iconos ArrowUp/Down.
- Bulk actions con lógica: "Asignar lote" → BulkAssignModal (barra de progreso, capacidad warning),
  "Cancelar" → ConfirmDialog + Promise.all de cancelService.
- Pantalla `/planning` Gantt: lanes por conductor, eje 06:00–22:00 (2px/min, 1920px),
  bloques coloreados por estado/riesgo, tooltips Radix, línea NOW animada, date picker + nav ± día.
  Lane "Sin asignar" en violeta. Sticky header de horas + sticky label de conductor.
- Link "Planning" con icono GanttChart añadido al sidebar.

### Sesión 4 (May 3, 2026)
Supabase Realtime en dashboard y drag-to-reassign en Gantt. Implementado:
- Hook `useRealtimeDashboard` con canal Supabase (`services`, `service_events`, `assignments`, `incidents`).
  Invalida TanStack Query automáticamente. Indicador visual: dot animado cuando conectado, hora del
  último update, contador de eventos. Reemplaza el botón "Auto-refresh · 30s" por el estado real.
  Feed de actividad con borde verde cuando hay conexión live.
- Drag-and-drop en Gantt: servicio draggable (cursor grab), lanes reciben drops con highlight azul
  + label "Soltar aquí". Si el servicio ya tiene vehículo → reasignación silenciosa (upsert mismo
  vehicleId, nuevo driverId). Si sin vehículo → abre QuickAssignModal. Servicios terminados
  (completed/cancelled/no_show) no son draggables.
- Guías punteadas en lanes cuando hay un drag en curso (feedback visual del target posible).

### Próximos pasos prioritarios (sesión 5)
1. **Reasignar bulk** — botón "Reasignar" en bulk actions de servicios.
2. **Búsqueda global Cmd+K** — paleta de búsqueda de servicios/conductores/vehículos.
3. **Exportación** — PDF o Excel del día desde la pantalla de servicios.
4. **Supabase Realtime en /planning** — actualizar Gantt automáticamente cuando cambia un servicio.
5. **Filtros funcionales en /planning** — filtrar lanes por conductor o estado.

### Sesión 5 (May 4, 2026)
Correcciones, mejoras de calidad y nuevas features de operativa. Implementado:
- Fix crítico en Planning: `fetchServices` ahora hace `.select('*, assignments(*))` para cargar
  asignaciones en queries de lista. Antes todos los servicios aparecían en "Sin asignar".
- DatePicker fiable: reemplazado patrón `button + showPicker()` por `<label><input sr-only></label>`
  en Servicios y Planning. Funciona en todos los navegadores.
- Flechas de navegación ± día en toolbar de Servicios (igual que Planning).
- Formulario de edición de servicio: sección "Asignación" con selects de conductor y vehículo.
  Al guardar, hace upsert en tabla assignments. `serviceToFormValues` precarga la asignación existente.
- Conductores y vehículos: estado derivado de servicios reales del día (no status estático de BD).
  Nuevas columnas: Servicios, Vehículo/Conductor, Próximo servicio.
- Planning: todos los conductores aparecen aunque no tengan servicios asignados ese día.
- Búsqueda global Cmd+K: paleta con búsqueda server-side debounced para servicios (todos los días),
  client-side para conductores/vehículos. Conductores y vehículos abren su modal de edición.
  Normalización de acentos. Integrada en Topbar y DashboardShell.
- Script `scripts/assign-seeded-services.mjs` para asignar conductores/vehículos a servicios semilla.

### Sesión 6 (May 4, 2026)
Retrasos en cadena, dashboard con fecha seleccionable y jornada del conductor. Implementado:
- Dashboard: selector de fecha (ChevronLeft/Right + label + "Hoy") igual que Servicios/Planning.
  KPIs, actividad y tablas se recalculan para la fecha seleccionada.
  Cuando no es hoy: banner informativo, texto del greeting adaptado.
- Planning — retrasos en cadena: cuando dos servicios consecutivos del mismo conductor tienen un gap
  < 30 min, se visualiza en el Gantt con una franja coloreada en el hueco (ámbar si < 30 min,
  rojo si < 10 min o solapamiento). Badge con los minutos disponibles.
- Planning — Jornada del conductor: clic en la label de un conductor abre un panel lateral
  con todos sus servicios del día en orden cronológico, gaps entre servicios, tiempo total
  trabajado, vehículo asignado y datos de contacto. Botón para ir a Servicios filtrado por ese conductor.

### Sesión 7 (May 4, 2026)
Completar retrasos en cadena y jornada del conductor (trabajo iniciado en sesión 6). Implementado:
- Planning — gaps de cadena en `lanes` useMemo: para cada conductor, se calculan los gaps entre
  servicios consecutivos (gap < 30 min). Se computan `x`, `width` y `minutes` para renderizado.
- Planning — `DriverDayPanel`: panel lateral de 300px que aparece al hacer clic en la label de
  un conductor. Muestra nombre, teléfono, estadísticas (nº servicios, tiempo trabajo, tiempo libre),
  lista cronológica con indicadores de gap entre servicios (divider si ≥ 30 min, badge ámbar/rojo si < 30/10 min).
  Panel posicionado fuera del scroll container (no se desplaza con el Gantt).
- Fix TypeScript `exactOptionalPropertyTypes`: `onLabelClick?: (() => void) | undefined` en
  `LaneProps`. `SearchPalette` modales renderizados condicionalmente para evitar pasar `undefined`.

### Próximos pasos prioritarios (sesión 8)
1. **Panel de alertas activas** — activar el bell del Topbar con un panel en tiempo real.
2. **Realtime en /planning** — hook useRealtimePlanning siguiendo el patrón de useRealtimeDashboard.
3. **Exportación del día** — PDF o Excel desde la toolbar de Servicios.
4. **Filtros en Planning** — filtrar lanes por conductor (buscar por nombre) y por estado de servicio.
5. **Bulk reassign** — botón "Reasignar" en bulk actions de la tabla de servicios.

---

## Propuestas de mejora (backlog estratégico)

Ideas identificadas en sesión 6. Ordenadas por impacto operativo.

### 🔴 Impacto alto — Core del negocio

- **Retrasos en cadena visual** ✅ — Visualización en Gantt de gaps críticos entre servicios consecutivos del mismo conductor. El dominio ya tenía `serviceOverlapsWith` y `getServiceRiskLevel`.
- **Dashboard con fecha seleccionable** ✅ — Ver la operativa de cualquier día, no solo hoy.
- **Realtime en /planning** — Gantt auto-actualizable cuando otro operador hace cambios. Mismo patrón que `useRealtimeDashboard`.
- **Panel de alertas activas** — Activar el bell del Topbar: panel con servicios sin asignar en < 30 min, incidencias críticas abiertas, conductores en riesgo de cadena. Sin infraestructura nueva.

### 🟡 Impacto medio-alto — Operativa mejorada

- **Jornada del conductor** ✅ — Drill-down desde el Gantt con cronología del día, gaps, vehículo y contacto.
- **Exportación del día** — PDF o Excel para hoja de ruta de conductores y facturación a agencias. Acción en toolbar de Servicios.
- **Filtros en Planning** — Chips en toolbar del Gantt: solo conductores con servicios hoy, búsqueda por nombre, filtro por tipo de servicio.
- **Vista del conductor (rol driver)** — Interfaz simplificada para tablet/móvil: ver propios servicios, cambiar estado, reportar incidencias. Ruta `/driver-app` con layout propio.

### 🟢 Impacto medio — Calidad y completitud

- **Toasts de confirmación** — Feedback visual al guardar servicios, asignar, cancelar. Componente `Toast` en DashboardShell con hook `useToast`.
- **Bulk reassign** — Botón "Reasignar" en bulk actions. Reusar `BulkAssignModal`.
- **Paginación / virtualización** — Para listas > 100 servicios.
- **Webfleet GPS** — `webfleet.provider.ts` tiene 3 TODOs. ETA en tiempo real, pins en mapa.
