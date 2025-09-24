import { VehicleResponse } from "@/services/vehicleServices"
import { getVehiclePrimaryImageUrl } from "@/lib/imageUtils"
import { encodeId } from "@/lib/idCodec"

export type CarCardData = {
  id: string // Now encrypted ID
  carName: string
  location: string
  hostName: string
  price: number
  rating: number
  reviewCount: number
  year: number
  transmission: string
  fuelType: string
  seats: number
  imageUrl: string
  isFavorite: boolean
  coding?: string
}

export const transformVehicleData = (vehicle: VehicleResponse): CarCardData => {
  const hostName = vehicle.users
    ? `${vehicle.users.first_name} ${vehicle.users.last_name}`
    : "Unknown Host"

  return {
    id: encodeId(vehicle.vehicle_id.toString()),
    carName: `${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
    location: "Manila, Philippines",
    hostName,
    price: vehicle.rate_per_day,
    rating: typeof vehicle.reviews_avg === 'number' && vehicle.reviews_avg > 0 ? Number(vehicle.reviews_avg.toFixed(1)) : 0,
    reviewCount: typeof vehicle.reviews_count === 'number' ? vehicle.reviews_count : 0,
    year: vehicle.year,
    transmission: vehicle.transmission || "Automatic",
    fuelType: vehicle.fuel_type || "Gasoline",
    seats: vehicle.seats,
    imageUrl: getVehiclePrimaryImageUrl(vehicle),
    isFavorite: false,
    coding: vehicle.coding,
  }
}


