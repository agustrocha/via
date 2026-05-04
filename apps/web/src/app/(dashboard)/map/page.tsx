import { PageHeader } from '@/shared/components/layout/PageHeader'
import { Badge } from '@/shared/components/ui/Badge'
import { Map } from 'lucide-react'

// Placeholder preparado para la integración con Webfleet.
// Cuando se implemente el proveedor real, VehicleMap recibirá ubicaciones
// desde el hook useVehicleLocations() que consumirá VehicleTrackingProvider.

export default function MapPage() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <PageHeader
        title="Mapa operativo"
        description="Localización de vehículos en tiempo real"
        actions={
          <Badge tone="neutral" square>
            Webfleet — pendiente de integración
          </Badge>
        }
      />

      <div className="flex flex-1 items-center justify-center bg-bg-sunken">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-line bg-bg-elev text-text-dim">
            <Map size={32} />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-md font-semibold text-text">Mapa no disponible</p>
            <p className="max-w-xs text-base text-text-muted">
              La integración con Webfleet está preparada en{' '}
              <code className="font-mono text-xs text-accent-text">
                infrastructure/vehicle-tracking/
              </code>
              . Configura las credenciales para activarla.
            </p>
          </div>
          <div className="mt-2 rounded-sm border border-line bg-bg-elev px-4 py-3 text-left">
            <p className="text-xs font-medium uppercase tracking-widest text-text-dim mb-2">
              Componentes preparados
            </p>
            <ul className="flex flex-col gap-1 text-base text-text-muted font-mono">
              {[
                '&lt;VehicleMap /&gt;',
                '&lt;VehicleMarker /&gt;',
                '&lt;ServiceMarker /&gt;',
                '&lt;MapFilters /&gt;',
                'useVehicleLocations()',
              ].map((c) => (
                <li key={c} dangerouslySetInnerHTML={{ __html: `· ${c}` }} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
