import type { VehicleLocation, VehicleTrackingProvider } from './vehicle-tracking.provider'

// Coordenadas centradas en Palma de Mallorca, coherentes con el prototipo
const MOCK_LOCATIONS: VehicleLocation[] = [
  {
    vehicleId:  'mock-v-12',
    externalId: 'V-12',
    latitude:   39.5696,
    longitude:  2.6502,
    speed:      45,
    heading:    270,
    timestamp:  new Date(),
    isOnline:   true,
  },
  {
    vehicleId:  'mock-v-08',
    externalId: 'V-08',
    latitude:   39.5489,
    longitude:  2.7003,
    speed:      0,
    heading:    0,
    timestamp:  new Date(),
    isOnline:   true,
  },
  {
    vehicleId:  'mock-v-19',
    externalId: 'V-19',
    latitude:   39.5781,
    longitude:  2.6248,
    speed:      55,
    heading:    120,
    timestamp:  new Date(),
    isOnline:   true,
  },
]

export class MockVehicleTrackingProvider implements VehicleTrackingProvider {
  async getVehicleLocations(): Promise<VehicleLocation[]> {
    return MOCK_LOCATIONS.map((loc) => ({
      ...loc,
      timestamp: new Date(),
      // Simula ligero movimiento en cada llamada
      latitude:  loc.latitude + (Math.random() - 0.5) * 0.001,
      longitude: loc.longitude + (Math.random() - 0.5) * 0.001,
    }))
  }

  async getVehicleLocation(vehicleId: string): Promise<VehicleLocation | null> {
    const loc = MOCK_LOCATIONS.find((l) => l.vehicleId === vehicleId)
    return loc ? { ...loc, timestamp: new Date() } : null
  }

  async syncVehicleLocations(): Promise<void> {
    // No-op en mock
  }
}
