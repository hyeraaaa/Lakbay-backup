"use client"
import { useState } from "react"
import FilterBar from "@/components/filters/FilterBar"
import { useVehicles } from "@/hooks/useVehicles"
import VehicleListSkeleton from "@/components/browse-vehicle/VehicleListSkeleton"
import VehicleList from "@/components/browse-vehicle/VehicleList"
import DesktopMapPanel from "@/components/map/DesktopMapPanel"
import MobileMapView from "@/components/map/MobileMapView"
import MapToggleButton from "@/components/map/MapToggleButton"
import { useAvailableContentHeight } from "@/hooks/useAvailableContentHeight"

const page = () => {
  const [showMap, setShowMap] = useState(false)
  const { vehicles, isLoading, error, refetch } = useVehicles()
  const contentHeight = useAvailableContentHeight()

  return (
    <div className="flex flex-col overflow-hidden">
      <FilterBar />
      <div className="flex gap-0 overflow-hidden relative" style={{ height: contentHeight !== null ? `${contentHeight}px` : undefined }}>
        <div className={`${showMap ? "hidden" : "block"} w-full md:w-[60%] lg:w-[45%] overflow-y-auto car-list-scroll p-4 space-y-4`}>
          {isLoading ? <VehicleListSkeleton /> : error ? null : <VehicleList vehicles={vehicles} />}
        </div>

        <DesktopMapPanel isLoading={isLoading} error={error} vehicles={vehicles} onRetry={refetch} />

        <MobileMapView showMap={showMap} isLoading={isLoading} error={error} vehicles={vehicles} onRetry={refetch} />

        <MapToggleButton showMap={showMap} onToggle={() => setShowMap(!showMap)} />
      </div>
    </div>
  )
}

export default page
