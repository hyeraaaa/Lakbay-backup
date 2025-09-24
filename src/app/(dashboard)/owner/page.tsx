"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { useVehicles } from "@/hooks/cars/useAddCars"
import VehiclesTable from "@/components/cars/vehiclesTable"
import { EmptyCarsState } from "@/components/cars/emptyCarState"
import { AddCarDialog } from "@/components/cars/addCarDialog"
import { Container } from "@/components/container"
import AnimatedAlert from "@/components/ui/AnimatedAlert"
export default function CarsPage() {
  const { vehicles, isLoadingVehicles, isCreating, createVehicle, fetchVehicles } = useVehicles()
  const [alertMessage, setAlertMessage] = useState("")
  const [alertVariant, setAlertVariant] = useState<"default" | "destructive" | "success" | "warning" | "info">("default")

  const handleCreateVehicle = async (formData: any) => {
    await createVehicle(formData)
  }

  const handleAlert = (message: string, variant: "default" | "destructive" | "success" | "warning" | "info" = "default") => {
    setAlertMessage(message)
    setAlertVariant(variant)
  }
  
  return ( 
    <div className="bg-background p-6">
        {/* Cars Display */}
        {isLoadingVehicles ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Loading your vehicles...</p>
          </div>
        ) : vehicles.length === 0 ? (
          <EmptyCarsState />
        ) : (
          <VehiclesTable vehicles={vehicles} onChange={fetchVehicles} />
        )}

        {/* Add Car Dialog */}
        <AddCarDialog onSubmit={handleCreateVehicle} isLoading={isCreating} onAlert={handleAlert} />
      
      {/* Alert */}
      {alertMessage && (
        <AnimatedAlert 
          message={alertMessage} 
          variant={alertVariant} 
          position="bottom-right" 
          onClose={() => setAlertMessage("")} 
        />
      )}
      </div>
  )
}
