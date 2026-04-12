export type GeoFenceViolationActionApi = "BLOCK" | "FLAG" | "WARN"

export interface WorkLocation {
  id: number
  tenantId: number
  name: string
  address: string | null
  lat: number
  lng: number
  radiusMeters: number
  wifiBssid: string | null
  wifiSsid: string | null
  violationAction: GeoFenceViolationActionApi
  requireSelfie: boolean
  blockMockGps: boolean
  minAccuracyMeters: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

/** Raw list envelope from `GET /api/work-locations` before `transformResponse`. */
export type WorkLocationsListApiResponse = {
  data: WorkLocation[]
}

export type UpsertWorkLocationPayload = {
  name: string
  address?: string | null
  lat: number
  lng: number
  radiusMeters?: number
  wifiBssid?: string | null
  wifiSsid?: string | null
  violationAction?: GeoFenceViolationActionApi
  requireSelfie?: boolean
  blockMockGps?: boolean
  minAccuracyMeters?: number
  isActive?: boolean
}
