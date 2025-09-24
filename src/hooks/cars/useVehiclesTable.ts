"use client"

import { useEffect, useId, useMemo, useState } from "react"
import type { PaginationState, SortingState } from "@tanstack/react-table"
import { vehicleService, type VehicleResponse } from "@/services/vehicleServices"

export function normalizeTransmissionLabel(raw?: string): string {
  if (!raw) return ""
  const value = raw.toLowerCase()
  if (/(^|\b)manual(\b|$)/.test(value) || value.includes("mt")) return "Manual"
  if (/(^|\b)automatic(\b|$)/.test(value) || value.includes("at")) return "Automatic"
  if (value.includes("cvt")) return "CVT"
  if (value.includes("amt")) return "AMT"
  if (value.includes("dct") || value.includes("dsg")) return "DCT/DSG"
  if (value.includes("tiptronic") || value.includes("manumatic")) return "Tiptronic"
  if (value.includes("single") || value.includes("evs")) return "Single-speed"
  return raw
}

export type VehicleRow = {
  id: number
  imageUrl: string | null
  brand: string
  model: string
  plate: string
  type: string
  year: number
  seats: number
  ratePerDay: number
  availability: string
  transmission?: string
  fuel_type?: string
  features: string[]
  coding?: string
  description: string
}

type Params = {
  vehicles: VehicleResponse[]
  onChange?: () => void
}

export function useVehiclesTable({ vehicles, onChange }: Params) {
  const id = useId()
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const [sorting, setSorting] = useState<SortingState>([{ id: "brand", desc: false }])
  const [isDeletingId, setIsDeletingId] = useState<number | null>(null)

  const data: VehicleRow[] = useMemo(
    () =>
      vehicles.map((v) => ({
        id: v.vehicle_id,
        imageUrl: v.vehicle_images?.[0]?.url ?? null,
        brand: v.brand,
        model: v.model,
        plate: v.plate_number,
        type: v.type,
        year: v.year,
        seats: v.seats,
        ratePerDay: v.rate_per_day,
        availability: v.availability,
        transmission: normalizeTransmissionLabel(v.transmission),
        fuel_type: v.fuel_type,
        features: v.features || [],
        coding: v.coding,
        description: v.description,
      })),
    [vehicles]
  )

  const handleDelete = async (vehicleId: number) => {
    try {
      setIsDeletingId(vehicleId)
      await vehicleService.deleteVehicle(vehicleId)
      onChange?.()
    } catch (err) {
      console.error("Failed to delete vehicle", err)
    } finally {
      setIsDeletingId(null)
    }
  }

  useEffect(() => {
    // reset to first page when vehicle list changes size
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [vehicles.length])

  return {
    id,
    data,
    pagination,
    setPagination,
    sorting,
    setSorting,
    isDeletingId,
    handleDelete,
  }
}


