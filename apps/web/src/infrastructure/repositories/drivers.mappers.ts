import type { Database } from '../supabase/database.types'
import type { Driver, DriverStatus } from '@/domain/drivers/driver.types'

type DbDriver = Database['public']['Tables']['drivers']['Row']

export function mapDbDriverToDomain(row: DbDriver): Driver {
  return {
    id:        row.id,
    firstName: row.first_name,
    lastName:  row.last_name,
    phone:     row.phone,
    email:     row.email,
    status:    row.status as DriverStatus,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}
