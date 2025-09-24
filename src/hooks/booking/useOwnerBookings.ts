import { useState, useEffect, useCallback } from 'react';
import { bookingService, Booking, BookingFilters, BookingListResponse } from '@/services/bookingServices';

interface UseOwnerBookingsReturn {
  bookings: Booking[] | null;
  isLoading: boolean;
  error: string;
  filters: BookingFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  updateFilters: (newFilters: Partial<BookingFilters>) => void;
  refreshBookings: () => Promise<void>;
  goToPage: (page: number) => void;
  clearFilters: () => void;
  setError: (error: string) => void;
  allBookings: Booking[];
}

export const useOwnerBookings = (): UseOwnerBookingsReturn => {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState<BookingFilters>({
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  const fetchBookings = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');
      
      // Backend now handles filtering and pagination
      const response: BookingListResponse = await bookingService.listBookings(filters);
      const all = response.bookings || [];
      setAllBookings(all);
      setBookings(response.bookings || []);
      setPagination({
        page: response.page || 1,
        limit: response.limit || 10,
        total: response.total || 0,
        totalPages: Math.ceil((response.total || 0) / (response.limit || 10))
      });
    } catch (err: any) {
      setError(err.message || 'Failed to fetch bookings');
      console.error('Error fetching owner bookings:', err);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const updateFilters = useCallback((newFilters: Partial<BookingFilters>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters
    }));
  }, []);

  const refreshBookings = useCallback(async () => {
    await fetchBookings();
  }, [fetchBookings]);

  const goToPage = useCallback((page: number) => {
    updateFilters({ page });
  }, [updateFilters]);

  const clearFilters = useCallback(() => {
    setFilters({
      page: 1,
      limit: 10
    });
  }, []);

  return {
    bookings,
    isLoading,
    error,
    filters,
    pagination,
    updateFilters,
    refreshBookings,
    goToPage,
    clearFilters,
    setError,
    allBookings,
  };
};
