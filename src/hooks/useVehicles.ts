import { useState, useEffect } from 'react';
import { vehicleService, VehicleResponse } from '@/services/vehicleServices';

export interface UseVehiclesReturn {
  vehicles: VehicleResponse[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useVehicles(): UseVehiclesReturn {
  const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVehicles = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await vehicleService.getAllVehicles();
      console.log('Fetched vehicles data:', data);
      console.log('Is array?', Array.isArray(data));
      setVehicles(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch vehicles');
      console.error('Error fetching vehicles:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  return {
    vehicles,
    isLoading,
    error,
    refetch: fetchVehicles,
  };
}
