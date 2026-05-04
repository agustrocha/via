export const DRIVER_STATUSES = [
  'available',
  'unavailable',
  'on_service',
  'inactive',
] as const
export type DriverStatus = (typeof DRIVER_STATUSES)[number]

export interface Driver {
  id: string
  firstName: string
  lastName: string
  phone: string
  email: string | null
  status: DriverStatus
  createdAt: Date
  updatedAt: Date
}

export function driverFullName(driver: Pick<Driver, 'firstName' | 'lastName'>): string {
  return `${driver.firstName} ${driver.lastName}`
}

export function driverInitials(driver: Pick<Driver, 'firstName' | 'lastName'>): string {
  return `${driver.firstName[0] ?? ''}${driver.lastName[0] ?? ''}`.toUpperCase()
}

export interface DriverFilters {
  status?: DriverStatus
  availableForDateTime?: Date
  search?: string
}
