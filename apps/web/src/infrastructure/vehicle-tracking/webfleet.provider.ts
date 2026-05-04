import type { VehicleLocation, VehicleTrackingProvider } from './vehicle-tracking.provider'

// Placeholder para la integración real con Webfleet.
// Implementar cuando se obtengan las credenciales y la documentación de la API.
//
// Webfleet API v2: https://www.webfleet.com/en_gb/webfleet/api/
// Credenciales requeridas: WEBFLEET_API_KEY, WEBFLEET_ACCOUNT, WEBFLEET_USERNAME

export class WebfleetProvider implements VehicleTrackingProvider {
  private readonly apiKey: string
  private readonly account: string
  private readonly username: string

  constructor(apiKey: string, account: string, username: string) {
    this.apiKey   = apiKey
    this.account  = account
    this.username = username
  }

  async getVehicleLocations(): Promise<VehicleLocation[]> {
    // TODO: implementar llamada a Webfleet showVehicleReportExtern o similar
    throw new Error('WebfleetProvider.getVehicleLocations() not implemented yet')
  }

  async getVehicleLocation(_vehicleId: string): Promise<VehicleLocation | null> {
    // TODO: implementar filtro por objectno (ID externo de Webfleet)
    throw new Error('WebfleetProvider.getVehicleLocation() not implemented yet')
  }

  async syncVehicleLocations(): Promise<void> {
    // TODO: implementar sincronización periódica con la tabla vehicles
    throw new Error('WebfleetProvider.syncVehicleLocations() not implemented yet')
  }
}

export function createVehicleTrackingProvider(): VehicleTrackingProvider {
  const apiKey   = process.env.WEBFLEET_API_KEY
  const account  = process.env.WEBFLEET_ACCOUNT
  const username = process.env.WEBFLEET_USERNAME

  if (apiKey && account && username) {
    return new WebfleetProvider(apiKey, account, username)
  }

  // Cae al mock si no hay credenciales configuradas
  const { MockVehicleTrackingProvider } = require('./mock-vehicle-tracking.provider')
  return new MockVehicleTrackingProvider()
}
