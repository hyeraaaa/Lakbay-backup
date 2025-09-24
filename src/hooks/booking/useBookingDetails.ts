"use client"

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Booking } from '@/services/bookingServices';
import { bookingService } from '@/services/bookingServices';
import { useJWT } from '@/contexts/JWTContext';

interface UseBookingDetailsProps {
  bookingId: string;
}

interface UseBookingDetailsReturn {
  booking: Booking | null;
  loading: boolean;
  error: string;
  handleAction: (action: string) => Promise<void>;
}

export function useBookingDetails({ bookingId }: UseBookingDetailsProps): UseBookingDetailsReturn {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useJWT();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    const fetchBookingDetails = async () => {
      if (!bookingId || !isAuthenticated) return;
      
      try {
        setLoading(true);
        setError('');
        const bookingData = await bookingService.getBookingDetails(parseInt(bookingId));
        setBooking(bookingData);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch booking details');
        console.error('Error fetching booking details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [bookingId, isAuthenticated]);

  const handleAction = async (action: string) => {
    if (!booking) return;
    
    try {
      switch (action) {
        case 'pay':
          const paymentResponse = await bookingService.initiatePayment(booking.booking_id);
          if (paymentResponse.checkout_url) {
            window.location.href = paymentResponse.checkout_url;
          }
          break;
        case 'cancel':
          if (confirm('Are you sure you want to cancel this booking?')) {
            await bookingService.cancelBooking(booking.booking_id);
            // Refresh booking data
            const updatedBooking = await bookingService.getBookingDetails(booking.booking_id);
            setBooking(updatedBooking);
          }
          break;
        case 'check-in':
          await bookingService.checkIn(booking.booking_id);
          // Refresh booking data
          const updatedBooking = await bookingService.getBookingDetails(booking.booking_id);
          setBooking(updatedBooking);
          break;
        case 'end-early':
          if (confirm('Are you sure you want to end this booking early?')) {
            await bookingService.endEarly(booking.booking_id);
            // Refresh booking data
            const updatedBooking = await bookingService.getBookingDetails(booking.booking_id);
            setBooking(updatedBooking);
          }
          break;
      }
    } catch (error: any) {
      setError(error.message || 'Action failed');
    }
  };

  return {
    booking,
    loading,
    error,
    handleAction
  };
}

