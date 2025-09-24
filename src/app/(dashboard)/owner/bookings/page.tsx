"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { SearchFiltersCard } from '@/components/booking/SearchFiltersCard';
import { PaginationControls } from '@/components/booking/PaginationControls';
import { ResultsSummary } from '@/components/booking/ResultsSummary';
import { OwnerBookingsTable } from '@/components/booking/OwnerBookingsTable';
import { useOwnerBookingsPage } from '@/hooks/booking/useOwnerBookingsPage';

const OwnerBookingsPage = () => {
  const {
    // auth
    isAuthenticated,
    authLoading,
    // local state
    searchQuery,
    statusFilter,
    showFilters,
    actionLoading,
    successMessage,
    setShowFilters,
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
  } = useOwnerBookingsPage();

  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
            <Button 
              variant="outline" 
              size="sm" 
              className="ml-4"
              onClick={() => setError('')}
            >
              Dismiss
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 space-y-6">
      {successMessage && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            {successMessage}
          </AlertDescription>
        </Alert>
      )}
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vehicle Bookings</h1>
          <p className="text-gray-600 mt-1">Manage bookings for your vehicles</p>
        </div>
        <Button onClick={handleRefresh} disabled={isLoading} variant="outline">
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <SearchFiltersCard
        searchQuery={searchQuery}
        onSearch={handleSearch}
        statusFilter={statusFilter}
        onStatusChange={handleStatusFilter}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        filters={filters}
        updateFilters={updateFilters}
        clearFilters={clearFilters}
        statusOptions={statusOptions}
      />



      <OwnerBookingsTable
        isLoading={isLoading}
        bookings={bookings}
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        onClearFilters={clearFilters}
        onAction={handleBookingAction}
        actionLoading={actionLoading}
      />

      <PaginationControls page={pagination.page} totalPages={pagination.totalPages} goToPage={goToPage} />

      <ResultsSummary
        count={bookings?.length || 0}
        total={pagination.total}
        page={pagination.page}
        totalPages={pagination.totalPages}
      />
    </div>
  );
};

export default OwnerBookingsPage;



