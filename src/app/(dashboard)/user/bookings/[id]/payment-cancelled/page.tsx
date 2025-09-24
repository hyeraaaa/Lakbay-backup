"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { XCircle, ArrowLeft, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { bookingService, BookingStatus } from "@/services/bookingServices"

export default function PaymentCancelledPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  
  const [booking, setBooking] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const bookingId = params.id

  useEffect(() => {
    if (bookingId) {
      loadBookingDetails()
    }
  }, [bookingId])

  const loadBookingDetails = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      const bookingData = await bookingService.getBookingDetails(Number(bookingId))
      setBooking(bookingData)
    } catch (err: any) {
      console.error('Error loading booking:', err)
      setError(err?.message || 'Failed to load booking details')
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: BookingStatus) => {
    const statusColors = {
      [BookingStatus.PENDING_PAYMENT]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      [BookingStatus.AWAITING_OWNER_APPROVAL]: 'bg-blue-100 text-blue-800 border-blue-200',
      [BookingStatus.CONFIRMED]: 'bg-green-100 text-green-800 border-green-200',
      [BookingStatus.ON_GOING]: 'bg-purple-100 text-purple-800 border-purple-200',
      [BookingStatus.CANCELED]: 'bg-red-100 text-red-800 border-red-200',
      [BookingStatus.COMPLETED]: 'bg-gray-100 text-gray-800 border-gray-200'
    }
    return statusColors[status] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const getStatusIcon = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.PENDING_PAYMENT:
        return <CreditCard className="w-4 h-4" />
      case BookingStatus.AWAITING_OWNER_APPROVAL:
        return <CreditCard className="w-4 h-4" />
      case BookingStatus.CONFIRMED:
        return <CreditCard className="w-4 h-4" />
      case BookingStatus.ON_GOING:
        return <CreditCard className="w-4 h-4" />
      case BookingStatus.CANCELED:
        return <XCircle className="w-4 h-4" />
      case BookingStatus.COMPLETED:
        return <CreditCard className="w-4 h-4" />
      default:
        return <CreditCard className="w-4 h-4" />
    }
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Error Loading Booking</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={loadBookingDetails}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <XCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Booking Not Found</h2>
            <p className="text-gray-600 mb-4">The booking you're looking for doesn't exist.</p>
            <Button onClick={() => router.push('/user/bookings')}>
              View My Bookings
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/user/bookings')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Bookings
          </Button>
          
          <div className="text-center">
            <div className="mb-4">
              <XCircle className="h-16 w-16 text-red-500 mx-auto" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Payment Cancelled
            </h1>
            <p className="text-gray-600">
              Your payment was cancelled. You can try again or modify your booking.
            </p>
          </div>
        </div>

        {/* Booking Details */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Booking Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Booking Details
                <Badge className={`${getStatusColor(booking.status)} border flex items-center gap-1`}>
                  {getStatusIcon(booking.status)}
                  {bookingService.utils.getStatusDisplayText(booking.status)}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Booking ID</label>
                <p className="text-gray-900">#{booking.booking_id}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">Vehicle</label>
                <p className="text-gray-900">
                  {booking.vehicle?.brand} {booking.vehicle?.model} ({booking.vehicle?.year})
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">Rental Period</label>
                <p className="text-gray-900">
                  {bookingService.utils.formatBookingDates(booking.start_date, booking.end_date)}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">Pickup Location</label>
                <p className="text-gray-900">{booking.pick_up_location}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">Drop-off Location</label>
                <p className="text-gray-900">{booking.drop_off_location}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">Booked On</label>
                <p className="text-gray-900">{formatDateTime(booking.created_at)}</p>
              </div>
            </CardContent>
          </Card>

          {/* Payment Information */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-8">
                <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Payment Cancelled</h3>
                <p className="text-gray-600 mb-4">
                  Your payment was not completed. The booking remains in pending payment status.
                </p>
                <p className="text-sm text-gray-500">
                  You can retry payment or modify your booking details.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">What would you like to do?</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={() => router.push(`/user/vehicle/${booking.vehicle?.vehicle_id}`)}
                className="flex-1"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Retry Payment
              </Button>
              <Button 
                variant="outline" 
                onClick={() => router.push('/user/bookings')}
                className="flex-1"
              >
                View My Bookings
              </Button>
              <Button 
                variant="outline" 
                onClick={() => router.push('/')}
                className="flex-1"
              >
                Browse Vehicles
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}





