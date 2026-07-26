import { zodResolver } from "@hookform/resolvers/zod"
import { useAbility } from "@casl/react"
import { Loader2Icon } from "lucide-react"
import { useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common/SelectDropdown"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import type { AppAbility } from "@/lib/casl/ability"
import {
  useCreateWorkLocationMutation,
  useUpdateWorkLocationMutation,
} from "@/store/apis/work-location.api"
import type { WorkLocation } from "@/types/work-location.interface"

import { VIOLATION_ACTION_OPTIONS } from "./WorkLocationForm.options"
import { WorkLocationLeafletMap } from "./WorkLocationLeafletMap"
import {
  workLocationUpsertSchema,
  type WorkLocationUpsertFormData,
} from "./WorkLocationUpsertForm.schema"

const emptyDefaults: WorkLocationUpsertFormData = {
  name: "",
  address: "",
  lat: 24.8607,
  lng: 67.0011,
  radiusMeters: 100,
  wifiBssid: "",
  wifiSsid: "",
  violationAction: "FLAG",
  requireSelfie: false,
  blockMockGps: true,
  minAccuracyMeters: 50,
  isActive: true,
}

const mapEntityToForm = (
  entity: WorkLocation | null,
): WorkLocationUpsertFormData => {
  if (!entity) {
    return emptyDefaults
  }
  return {
    name: entity.name,
    address: entity.address ?? "",
    lat: entity.lat,
    lng: entity.lng,
    radiusMeters: entity.radiusMeters,
    wifiBssid: entity.wifiBssid ?? "",
    wifiSsid: entity.wifiSsid ?? "",
    violationAction: entity.violationAction,
    requireSelfie: entity.requireSelfie,
    blockMockGps: entity.blockMockGps,
    minAccuracyMeters: entity.minAccuracyMeters,
    isActive: entity.isActive,
  }
}

const trimToNull = (value: string | undefined): string | null => {
  const t = value?.trim()
  return t ? t : null
}

type WorkLocationUpsertFormProps = {
  entity: WorkLocation | null
  isNew: boolean
  workLocationId?: number
}

export const WorkLocationUpsertForm = ({
  entity,
  isNew,
  workLocationId,
}: WorkLocationUpsertFormProps) => {
  const navigate = useNavigate()
  const ability = useAbility<AppAbility>()
  const canSubmit = isNew
    ? ability.can("create", "work_location")
    : ability.can("update", "work_location")
  const [createLocation, { isLoading: isCreating }] =
    useCreateWorkLocationMutation()
  const [updateLocation, { isLoading: isUpdating }] =
    useUpdateWorkLocationMutation()

  const defaultValues = useMemo(() => mapEntityToForm(entity), [entity])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<WorkLocationUpsertFormData>({
    resolver: zodResolver(workLocationUpsertSchema),
    defaultValues,
  })

  useEffect(() => {
    reset(mapEntityToForm(entity))
  }, [entity, reset])

  const lat = watch("lat")
  const lng = watch("lng")
  const radiusMeters = watch("radiusMeters")
  const violationAction = watch("violationAction")
  const requireSelfie = watch("requireSelfie")
  const blockMockGps = watch("blockMockGps")
  const isActive = watch("isActive")

  const isSubmitting = isCreating || isUpdating

  const handleLatLngChange = (nextLat: number, nextLng: number) => {
    setValue("lat", nextLat, { shouldValidate: true, shouldDirty: true })
    setValue("lng", nextLng, { shouldValidate: true, shouldDirty: true })
  }

  const onSubmit = async (data: WorkLocationUpsertFormData) => {
    const body = {
      name: data.name.trim(),
      address: trimToNull(data.address),
      lat: data.lat,
      lng: data.lng,
      radiusMeters: data.radiusMeters,
      wifiBssid: trimToNull(data.wifiBssid),
      wifiSsid: trimToNull(data.wifiSsid),
      violationAction: data.violationAction,
      requireSelfie: data.requireSelfie,
      blockMockGps: data.blockMockGps,
      minAccuracyMeters: data.minAccuracyMeters,
      isActive: data.isActive,
    }

    try {
      if (isNew) {
        const created = await createLocation(body).unwrap()
        toast.success("Work location created")
        navigate(`/work-locations/${created.id}`, { replace: true })
        return
      }
      if (workLocationId == null) {
        return
      }
      await updateLocation({ id: workLocationId, body }).unwrap()
      toast.success("Work location saved")
    } catch {
      toast.error(
        isNew ? "Could not create work location" : "Could not save changes",
      )
    }
  }

  const handleCancel = () => {
    navigate("/work-locations")
  }

  return (
    <form
      className="flex flex-col gap-8"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="wl-name">Name</FieldLabel>
            <Input
              id="wl-name"
              {...register("name")}
              placeholder="e.g. Head office"
              className={errors.name ? "border-destructive" : undefined}
              aria-invalid={!!errors.name}
              autoComplete="off"
            />
            {errors.name?.message ? (
              <FieldError errors={[{ message: errors.name.message }]} />
            ) : null}
          </Field>

          <Field>
            <FieldLabel htmlFor="wl-address">Address (optional)</FieldLabel>
            <Input
              id="wl-address"
              {...register("address")}
              placeholder="Street, city"
              className={errors.address ? "border-destructive" : undefined}
              aria-invalid={!!errors.address}
              autoComplete="street-address"
            />
            {errors.address?.message ? (
              <FieldError errors={[{ message: errors.address.message }]} />
            ) : null}
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="wl-lat">Latitude</FieldLabel>
              <Input
                id="wl-lat"
                type="number"
                step="any"
                {...register("lat", { valueAsNumber: true })}
                className={errors.lat ? "border-destructive" : undefined}
                aria-invalid={!!errors.lat}
              />
              {errors.lat?.message ? (
                <FieldError errors={[{ message: errors.lat.message }]} />
              ) : null}
            </Field>
            <Field>
              <FieldLabel htmlFor="wl-lng">Longitude</FieldLabel>
              <Input
                id="wl-lng"
                type="number"
                step="any"
                {...register("lng", { valueAsNumber: true })}
                className={errors.lng ? "border-destructive" : undefined}
                aria-invalid={!!errors.lng}
              />
              {errors.lng?.message ? (
                <FieldError errors={[{ message: errors.lng.message }]} />
              ) : null}
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="wl-radius">Radius (meters)</FieldLabel>
            <Input
              id="wl-radius"
              type="number"
              min={1}
              {...register("radiusMeters", { valueAsNumber: true })}
              className={
                errors.radiusMeters ? "border-destructive" : undefined
              }
              aria-invalid={!!errors.radiusMeters}
            />
            {errors.radiusMeters?.message ? (
              <FieldError errors={[{ message: errors.radiusMeters.message }]} />
            ) : null}
          </Field>

          <SelectDropdown
            label="When outside the fence"
            placeholder="Choose policy"
            options={VIOLATION_ACTION_OPTIONS}
            value={violationAction}
            onChange={(opt) =>
              setValue("violationAction", opt.id, { shouldValidate: true })
            }
            displayKey="label"
            valueKey="id"
            error={errors.violationAction?.message}
            triggerClassName="h-10 w-full justify-between font-normal"
            searchable={false}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="wl-bssid">Wi‑Fi BSSID (optional)</FieldLabel>
              <Input
                id="wl-bssid"
                {...register("wifiBssid")}
                placeholder="AA:BB:CC:DD:EE:FF"
                className={errors.wifiBssid ? "border-destructive" : undefined}
                aria-invalid={!!errors.wifiBssid}
                autoComplete="off"
              />
              {errors.wifiBssid?.message ? (
                <FieldError errors={[{ message: errors.wifiBssid.message }]} />
              ) : null}
            </Field>
            <Field>
              <FieldLabel htmlFor="wl-ssid">Wi‑Fi name (optional)</FieldLabel>
              <Input
                id="wl-ssid"
                {...register("wifiSsid")}
                placeholder="Office-Guest"
                className={errors.wifiSsid ? "border-destructive" : undefined}
                aria-invalid={!!errors.wifiSsid}
                autoComplete="off"
              />
              {errors.wifiSsid?.message ? (
                <FieldError errors={[{ message: errors.wifiSsid.message }]} />
              ) : null}
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="wl-min-acc">Min GPS accuracy (meters)</FieldLabel>
            <Input
              id="wl-min-acc"
              type="number"
              min={1}
              {...register("minAccuracyMeters", { valueAsNumber: true })}
              className={
                errors.minAccuracyMeters ? "border-destructive" : undefined
              }
              aria-invalid={!!errors.minAccuracyMeters}
            />
            {errors.minAccuracyMeters?.message ? (
              <FieldError
                errors={[{ message: errors.minAccuracyMeters.message }]}
              />
            ) : null}
          </Field>

          <div className="flex flex-col gap-4 rounded-lg border border-border p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">Require selfie at check-in</p>
                <p className="text-muted-foreground text-xs">
                  Employees must capture a photo when punching in
                </p>
              </div>
              <Switch
                id="wl-selfie"
                checked={requireSelfie}
                onCheckedChange={(checked) =>
                  setValue("requireSelfie", checked, { shouldValidate: true })
                }
                aria-label="Require selfie at check-in"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">Block mock GPS</p>
                <p className="text-muted-foreground text-xs">
                  Reject locations that look spoofed when the device reports it
                </p>
              </div>
              <Switch
                id="wl-mock"
                checked={blockMockGps}
                onCheckedChange={(checked) =>
                  setValue("blockMockGps", checked, { shouldValidate: true })
                }
                aria-label="Block mock GPS"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">Active</p>
                <p className="text-muted-foreground text-xs">
                  Inactive locations stay in the directory but won’t be used for new assignments
                </p>
              </div>
              <Switch
                id="wl-active"
                checked={isActive}
                onCheckedChange={(checked) =>
                  setValue("isActive", checked, { shouldValidate: true })
                }
                aria-label="Location is active"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel className="text-sm font-medium">
            Location on map
          </FieldLabel>
          <p className="text-muted-foreground text-xs">
            Click the map to move the pin, or drag the pin. The circle shows the
            allowed radius.
          </p>
          <WorkLocationLeafletMap
            lat={lat}
            lng={lng}
            radiusMeters={radiusMeters}
            onLatLngChange={handleLatLngChange}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
        <Button
          type="submit"
          disabled={isSubmitting || !canSubmit}
          className="inline-flex items-center gap-2"
        >
          {isSubmitting ? (
            <Loader2Icon className="size-4 shrink-0 animate-spin" aria-hidden />
          ) : null}
          {isNew ? "Create location" : "Save changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
