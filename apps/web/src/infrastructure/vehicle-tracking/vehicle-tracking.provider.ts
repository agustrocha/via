// La app solo depende de esta interfaz — nunca directamente de Webfleet.
// Para cambiar de proveedor, se cambia la implementación, no los consumidores.

export interface VehicleLocation {
  vehicleId: string
  externalId: string | null
  latitude: number
  longitude: number
  speed: number       // km/h
  heading: number     // grados 0-360
  timestamp: Date
  isOnline: boolean
}

export interface VehicleTrackingProvider {
  getVehicleLocations(): Promise<VehicleLocation[]>
  getVehicleLocation(vehicleId: string): Promise<VehicleLocation | null>
  syncVehicleLocations(): Promise<void>
}
