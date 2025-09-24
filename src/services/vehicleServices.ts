import { apiRequest } from '@/lib/jwt';
import type { Review } from '@/services/bookingServices';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface VehicleData {
  description: string;
  plate_number: string;
  model: string;
  brand: string;
  type: 'sedan' | 'suv' | 'truck' | 'van' | 'luxury' | 'electric' | 'hybrid';
  year: number;
  seats: number;
  rate_per_day: number;
  transmission?: string; // backend accepts flexible strings (e.g., 'manual', 'automatic', 'cvt', 'amt', ...)
  features?: string[];
  color?: string;
  fuel_type?: 'gasoline' | 'diesel' | 'electric' | 'hybrid';
  mileage?: number;
  insurance_info?: object;
  location?: object;
  coding?: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY';
}

export interface VehicleResponse {
  vehicle_id: number;
  owner_id: number;
  description: string;
  plate_number: string;
  availability: string;
  model: string;
  brand: string;
  type: string;
  year: number;
  seats: number;
  rate_per_day: number;
  is_registered: boolean;
  created_at: string;
  updated_at: string;
  color?: string;
  features: string[];
  fuel_type?: string;
  transmission?: string;
  coding?: string;
  mileage?: number;
  vehicle_images?: VehicleImage[];
  // Coordinates from latest owner enrollment request (flattened on response)
  garage_latitude?: number | null;
  garage_longitude?: number | null;
  garage_location_name?: string | null;
  users?: {
    first_name: string;
    last_name: string;
    profile_picture?: string;
  };
  // Aggregated review stats present in list endpoint
  reviews_avg?: number;
  reviews_count?: number;
}

export interface VehicleImage {
  vehicle_image_id: number;
  vehicle_id: number;
  url: string;
  is_primary: boolean;
  uploaded_at: string;
  image_order: number;
}

class VehicleService {
  private async parseAndThrow(response: Response, fallbackMsg: string): Promise<never> {
    let message = fallbackMsg;
    try {
      const text = await response.text();
      if (text) {
        try {
          const json = JSON.parse(text);
          message = json.message || json.error || text;
        } catch {
          message = text;
        }
      }
    } catch {}
    throw new Error(`${response.status} ${response.statusText}: ${message}`);
  }

  async createVehicle(vehicleData: VehicleData): Promise<VehicleResponse> {
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/vehicles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(vehicleData),
      });

      if (!response.ok) {
        return this.parseAndThrow(response, 'Failed to create vehicle');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating vehicle:', error);
      throw error;
    }
  }

  async getMyVehicles(): Promise<VehicleResponse[]> {
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/vehicles/owner/my-vehicles`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch vehicles');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      throw error;
    }
  }

  async getAllVehicles(): Promise<VehicleResponse[]> {
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/vehicles`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch vehicles');
      }

      const data = await response.json();
      // The API returns { vehicles: VehicleResponse[], pagination: {...} }
      // We need to extract the vehicles array
      return data.vehicles || data;
    } catch (error) {
      console.error('Error fetching all vehicles:', error);
      throw error;
    }
  }

  async getVehicleById(vehicleId: number): Promise<VehicleResponse> {
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/vehicles/${vehicleId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch vehicle');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching vehicle by id:', error);
      throw error;
    }
  }

  async uploadVehicleImages(vehicleId: number, images: File[]): Promise<VehicleImage[]> {
    try {
      const formData = new FormData();
      images.forEach((image) => {
        formData.append('images', image);
      });

      const response = await apiRequest(`${API_BASE_URL}/api/vehicles/${vehicleId}/images`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to upload images');
      }

      return await response.json();
    } catch (error) {
      console.error('Error uploading vehicle images:', error);
      throw error;
    }
  }

  async updateVehicle(vehicleId: number, vehicleData: Partial<VehicleData>): Promise<VehicleResponse> {
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/vehicles/${vehicleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(vehicleData),
      });

      if (!response.ok) {
        return this.parseAndThrow(response, 'Failed to update vehicle');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating vehicle:', error);
      throw error;
    }
  }

  async deleteVehicle(vehicleId: number): Promise<void> {
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/vehicles/${vehicleId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        return this.parseAndThrow(response, 'Failed to delete vehicle');
      }
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      throw error;
    }
  }

  async getVehicleReviews(vehicleId: number): Promise<VehicleReview[]> {
    try {
      const response = await apiRequest(`${API_BASE_URL}/api/vehicles/${vehicleId}/reviews`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch vehicle reviews');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching vehicle reviews:', error);
      throw error;
    }
  }
}

export const vehicleService = new VehicleService();

export type VehicleReview = Review & {
  users?: {
    user_id: number;
    first_name: string;
    last_name: string;
    profile_picture?: string | null;
  };
};
