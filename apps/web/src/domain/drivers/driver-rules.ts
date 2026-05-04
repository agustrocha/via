import type { Driver } from './driver.types'

export function isDriverAssignable(driver: Driver): boolean {
  return driver.status === 'available' || driver.status === 'on_service'
}

export function isDriverActive(driver: Driver): boolean {
  return driver.status !== 'inactive'
}
