"use client"

import { Badge } from "@/components/ui/badge"
import { Info } from "lucide-react"

type VehicleFeaturesProps = {
  description?: string | null
  features?: string[] | null
}

export default function VehicleFeatures({ description, features }: VehicleFeaturesProps) {
  return (
    <>
      {/* Vehicle description */}
      <div className="border-t pt-6">
        <h3 className="font-semibold text-lg mb-4">Vehicle description</h3>
        <div className="flex items-start gap-2">
          <Info className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
          <p className="text-gray-600 text-sm">
            {description?.trim() || "No description provided for this vehicle."}
          </p>
        </div>
      </div>

      {/* Vehicle Features */}
      <div className="border-t pt-6">
        <h3 className="font-semibold text-lg mb-4">Vehicle features</h3>
        {!features || features.length === 0 ? (
          <p className="text-sm text-gray-600">No listed features.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {features.map((f, idx) => (
              <Badge
                key={`${f}-${idx}`}
                variant="outline"
                className="px-3 py-1 bg-gray-50 border-gray-200 text-gray-800"
              >
                {f}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </>
  )
}


