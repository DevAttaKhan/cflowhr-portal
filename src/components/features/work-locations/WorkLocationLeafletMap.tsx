import L, { type LeafletMouseEvent, type DragEndEvent } from "leaflet"
import { useCallback, useEffect } from "react"
import {
  Circle,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet"

import "leaflet/dist/leaflet.css"

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png"
import markerIcon from "leaflet/dist/images/marker-icon.png"
import markerShadow from "leaflet/dist/images/marker-shadow.png"

const defaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

L.Marker.mergeOptions({ icon: defaultIcon })

const DEFAULT_CENTER: [number, number] = [24.8607, 67.0011]

type MapClickLayerProps = {
  onMapClick: (lat: number, lng: number) => void
}

const MapClickLayer = ({ onMapClick }: MapClickLayerProps) => {
  useMapEvents({
    click(e: LeafletMouseEvent) {
      onMapClick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

type RecenterProps = {
  lat: number
  lng: number
}

const RecenterOnPin = ({ lat, lng }: RecenterProps) => {
  const map = useMap()
  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return
    }
    map.setView([lat, lng], map.getZoom(), { animate: false })
  }, [lat, lng, map])
  return null
}

export type WorkLocationLeafletMapProps = {
  lat: number
  lng: number
  radiusMeters: number
  onLatLngChange: (nextLat: number, nextLng: number) => void
  /** Announced when map is focused for screen readers */
  ariaLabel?: string
}

export const WorkLocationLeafletMap = ({
  lat,
  lng,
  radiusMeters,
  onLatLngChange,
  ariaLabel = "Map: click to place the pin, or drag the pin to adjust coordinates",
}: WorkLocationLeafletMapProps) => {
  const safeLat = Number.isFinite(lat) ? lat : DEFAULT_CENTER[0]
  const safeLng = Number.isFinite(lng) ? lng : DEFAULT_CENTER[1]
  const radius =
    Number.isFinite(radiusMeters) && radiusMeters > 0 ? radiusMeters : 100

  const handleMapClick = useCallback(
    (nextLat: number, nextLng: number) => {
      onLatLngChange(nextLat, nextLng)
    },
    [onLatLngChange],
  )

  return (
    <div
      className="relative z-0 h-[min(420px,55vh)] w-full overflow-hidden rounded-lg border border-border bg-muted"
      role="region"
      aria-label={ariaLabel}
    >
      <MapContainer
        center={[safeLat, safeLng]}
        zoom={15}
        className="size-full [&_.leaflet-control-attribution]:text-[10px]"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickLayer onMapClick={handleMapClick} />
        <RecenterOnPin lat={safeLat} lng={safeLng} />
        <Marker
          position={[safeLat, safeLng]}
          draggable
          eventHandlers={{
            dragend: (e: DragEndEvent) => {
              const m = e.target as L.Marker
              const ll = m.getLatLng()
              onLatLngChange(ll.lat, ll.lng)
            },
          }}
        />
        <Circle
          center={[safeLat, safeLng]}
          radius={radius}
          pathOptions={{
            color: "hsl(var(--primary))",
            fillColor: "hsl(var(--primary))",
            fillOpacity: 0.12,
            weight: 2,
          }}
        />
      </MapContainer>
    </div>
  )
}
