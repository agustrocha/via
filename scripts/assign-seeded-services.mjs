// Script para asignar conductores y vehículos a los servicios sembrados (4-10 mayo 2026)
const SUPABASE_URL = 'https://awlciqwehsjxqztfpzdn.supabase.co'
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3bGNpcXdlaHNqeHF6dGZwemRuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NzIyMDMyMCwiZXhwIjoyMDkyNzk2MzIwfQ.RhYBO9MBRY6uGEyEMD110sNQTpdD1b63A3XO06HEpR4'
const ADMIN_ID = '20d8ecc2-de53-45b3-8cab-88c83041a14d'

const headers = {
  'Content-Type': 'application/json',
  'apikey': SERVICE_ROLE_KEY,
  'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
  'Prefer': 'return=representation',
}

async function query(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, { headers, ...options })
  const text = await res.text()
  if (!res.ok) throw new Error(`${res.status} ${path}: ${text}`)
  return text ? JSON.parse(text) : null
}

async function main() {
  // 1. Obtener todos los servicios de la semana sembrada sin asignación
  const services = await query(
    `/services?select=id,status,pickup_datetime,passenger_count&pickup_datetime=gte.2026-05-04&pickup_datetime=lt.2026-05-11&order=pickup_datetime.asc`
  )
  console.log(`Total servicios semana: ${services.length}`)

  // 2. Ver cuáles ya tienen asignación
  const assignments = await query(`/assignments?select=service_id&service_id=in.(${services.map(s => `"${s.id}"`).join(',')})`)
  const assignedIds = new Set(assignments.map(a => a.service_id))
  const unassigned = services.filter(s => !assignedIds.has(s.id))
  console.log(`Ya asignados: ${assignedIds.size}, Pendientes: ${unassigned.length}`)

  // Conductores y vehículos disponibles
  const drivers = await query(`/drivers?select=id,first_name,last_name&limit=10`)
  const vehicles = await query(`/vehicles?select=id,plate,capacity&limit=10`)
  console.log('Conductores:', drivers.map(d => `${d.first_name} ${d.last_name}`).join(', '))
  console.log('Vehículos:', vehicles.map(v => `${v.plate}(cap${v.capacity})`).join(', '))

  if (unassigned.length === 0) {
    console.log('Todos los servicios ya están asignados.')
    return
  }

  // 3. Asignar ~70% de los no asignados (dejar algunos como pending_assignment)
  const toAssign = unassigned.slice(0, Math.ceil(unassigned.length * 0.75))
  console.log(`\nAsignando ${toAssign.length} servicios...`)

  let ok = 0, err = 0
  for (let i = 0; i < toAssign.length; i++) {
    const svc = toAssign[i]
    // Round-robin conductor y vehículo según pax
    const driver = drivers[i % drivers.length]
    // Elegir vehículo con capacidad suficiente o el más grande
    const suitable = vehicles.filter(v => v.capacity >= svc.passenger_count)
    const vehicle = suitable.length > 0
      ? suitable[i % suitable.length]
      : vehicles.reduce((a, b) => a.capacity > b.capacity ? a : b)

    try {
      // Insertar asignación
      await query(`/assignments`, {
        method: 'POST',
        body: JSON.stringify({
          service_id: svc.id,
          driver_id: driver.id,
          vehicle_id: vehicle.id,
          assigned_by: ADMIN_ID,
          assigned_at: new Date().toISOString(),
        }),
      })

      // Actualizar estado del servicio
      await query(`/services?id=eq.${svc.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'assigned' }),
      })

      console.log(`  ✓ ${svc.id.slice(0, 18)}… → ${driver.first_name} ${driver.last_name} + ${vehicle.plate}`)
      ok++
    } catch (e) {
      console.error(`  ✗ ${svc.id.slice(0, 18)}…: ${e.message}`)
      err++
    }
  }

  console.log(`\nFinalizado: ${ok} asignados, ${err} errores.`)

  // 4. Verificar estado final
  const allSvcs = await query(`/services?select=id,status&pickup_datetime=gte.2026-05-04&pickup_datetime=lt.2026-05-11`)
  const statusCount = {}
  for (const s of allSvcs) statusCount[s.status] = (statusCount[s.status] ?? 0) + 1
  console.log('\nEstado final de servicios semana:')
  for (const [status, count] of Object.entries(statusCount)) {
    console.log(`  ${status}: ${count}`)
  }
}

main().catch(console.error)
