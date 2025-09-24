"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useJWT } from "@/contexts/JWTContext";
import { BookingFilters, BookingStatus, bookingService } from "@/services/bookingServices";
import { useOwnerBookings } from "@/hooks/booking/useOwnerBookings";

export type AlertVariant = "default" | "destructive" | "success" | "warning" | "info";

export const useOwnerBookingsPage = () => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});
  const [successMessage, setSuccessMessage] = useState<string>("");

  const { user, isAuthenticated, isLoading: authLoading } = useJWT();
  const router = useRouter();

  const {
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
  } = useOwnerBookings();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  // Debounce search filter updates (apply only after user stops typing)
  useEffect(() => {
    const timer = setTimeout(() => {
      updateFilters({ q: searchQuery || undefined, page: 1 } as Partial<BookingFilters>);
    }, 2000);
    return () => clearTimeout(timer);
  }, [searchQuery, updateFilters]);

  const handleStatusFilter = useCallback(
    (status: BookingStatus | "all") => {
      setStatusFilter(status);
      updateFilters({ status: status === "all" ? undefined : status, page: 1 });
    },
    [updateFilters]
  );

  const handleRefresh = useCallback(() => {
    refreshBookings();
  }, [refreshBookings]);

  const handleBookingAction = useCallback(
    async (action: string, bookingId: number) => {
      const actionKey = `${action}-${bookingId}`;
      try {
        setActionLoading((prev) => ({ ...prev, [actionKey]: true }));

        switch (action) {
          case "approve":
            await bookingService.approveBooking(bookingId);
            setSuccessMessage("Booking approved successfully!");
            setTimeout(() => setSuccessMessage(""), 3000);
            await refreshBookings();
            break;
          case "checkout":
            await bookingService.checkOut(bookingId);
            await refreshBookings();
            break;
          case "checkin":
            await bookingService.checkIn(bookingId);
            await refreshBookings();
            break;
          case "complete":
            await bookingService.completeBooking(bookingId);
            await refreshBookings();
            break;
          case "view":
            router.push(`/user/bookings/booking-details/${bookingId}`);
            break;
          default:
            break;
        }
      } catch (error: any) {
        // eslint-disable-next-line no-console
        console.error(`Error in ${action} for booking ${bookingId}:`, error);
        setError(error?.message || `${action} failed`);
      } finally {
        setActionLoading((prev) => ({ ...prev, [actionKey]: false }));
      }
    },
    [refreshBookings, router, setError]
  );

  const handleAlert = useCallback((message: string, _variant: AlertVariant) => {
    // Placeholder for a real toast system
    // eslint-disable-next-line no-console
    console.log(message);
  }, []);

  const statusCounts = useMemo(() => {
    // Use full dataset for stats (not filtered by UI filters)
    const source = allBookings || [];
    if (!source) {
      return {
        total: 0,
        pending: 0,
        awaiting: 0,
        confirmed: 0,
        ongoing: 0,
        completed: 0,
        canceled: 0,
      };
    }
    return {
      total: source.length,
      pending: source.filter((b) => b.status === BookingStatus.PENDING_PAYMENT).length,
      awaiting: source.filter((b) => b.status === BookingStatus.AWAITING_OWNER_APPROVAL).length,
      confirmed: source.filter((b) => b.status === BookingStatus.CONFIRMED).length,
      ongoing: source.filter((b) => b.status === BookingStatus.ON_GOING).length,
      completed: source.filter((b) => b.status === BookingStatus.COMPLETED).length,
      canceled: source.filter((b) => b.status === BookingStatus.CANCELED).length,
    };
  }, [allBookings]);

  const statusOptions = useMemo(
    () => [
      { value: "all" as const, label: "All Bookings" },
      { value: BookingStatus.PENDING_PAYMENT, label: "Pending Payment" },
      { value: BookingStatus.AWAITING_OWNER_APPROVAL, label: "Awaiting Approval" },
      { value: BookingStatus.CONFIRMED, label: "Confirmed" },
      { value: BookingStatus.ON_GOING, label: "On Going" },
      { value: BookingStatus.CANCELED, label: "Canceled" },
      { value: BookingStatus.COMPLETED, label: "Completed" },
    ],
    []
  );

  return {
    // auth
    isAuthenticated,
    authLoading,
    user,
    // local state
    searchQuery,
    statusFilter,
    showFilters,
    actionLoading,
    successMessage,
    setShowFilters,
    setSuccessMessage,
    // data
    bookings,
    isLoading,
    error,
    filters,
    pagination,
    statusCounts,
    statusOptions,
    // actions
    handleSearch,
    handleStatusFilter,
    handleRefresh,
    handleBookingAction,
    handleAlert,
    updateFilters,
    refreshBookings,
    goToPage,
    clearFilters,
    setError,
  };
};

export default useOwnerBookingsPage;


