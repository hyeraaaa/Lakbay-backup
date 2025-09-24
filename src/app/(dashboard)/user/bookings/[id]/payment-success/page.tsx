"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { CheckCircle, Clock, AlertCircle, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { bookingService, BookingStatus, PaymentStatus } from "@/services/bookingServices"
import { useJWT } from "@/contexts/JWTContext"

export default function PaymentSuccessPage() {
  const params = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user } = useJWT()
  
  const [booking, setBooking] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  
  const sessionId = searchParams.get('session_id')
  const bookingId = params.id

  const loadBookingDetails = useCallback(async () => {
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
  }, [bookingId])

  const paymentDetails = booking?.payment_details?.[0]
  const isPaymentCompleted = paymentDetails?.payment_status === PaymentStatus.COMPLETED
  const isAwaitingApproval = booking?.status === BookingStatus.AWAITING_OWNER_APPROVAL

  useEffect(() => {
    if (bookingId) {
      loadBookingDetails()
    }
  }, [bookingId, loadBookingDetails])

  // Auto-refresh for pending payments
  useEffect(() => {
    if (!isPaymentCompleted && booking) {
      const interval = setInterval(() => {
        loadBookingDetails()
      }, 10000) // Refresh every 10 seconds

      return () => clearInterval(interval)
    }
  }, [isPaymentCompleted, booking, loadBookingDetails])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await loadBookingDetails()
    setIsRefreshing(false)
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
        return <Clock className="w-4 h-4" />
      case BookingStatus.AWAITING_OWNER_APPROVAL:
        return <Clock className="w-4 h-4" />
      case BookingStatus.CONFIRMED:
        return <CheckCircle className="w-4 h-4" />
      case BookingStatus.ON_GOING:
        return <Clock className="w-4 h-4" />
      case BookingStatus.CANCELED:
        return <AlertCircle className="w-4 h-4" />
      case BookingStatus.COMPLETED:
        return <CheckCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const getPaymentStatusColor = (status: PaymentStatus) => {
    const statusColors = {
      [PaymentStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
      [PaymentStatus.COMPLETED]: 'bg-green-100 text-green-800',
      [PaymentStatus.DENIED]: 'bg-red-100 text-red-800',
      [PaymentStatus.REFUNDED]: 'bg-blue-100 text-blue-800',
      [PaymentStatus.PARTIALLY_REFUNDED]: 'bg-orange-100 text-orange-800',
      [PaymentStatus.EXPIRED]: 'bg-gray-100 text-gray-800'
    }
    return statusColors[status] || 'bg-gray-100 text-gray-800'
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
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Error Loading Booking</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={handleRefresh} disabled={isRefreshing}>
              {isRefreshing ? 'Retrying...' : 'Try Again'}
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
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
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
              {isPaymentCompleted ? (
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
              ) : (
                <Clock className="h-16 w-16 text-blue-500 mx-auto" />
              )}
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {isPaymentCompleted ? 'Payment Successful!' : 'Payment Processing...'}
            </h1>
            <p className="text-gray-600">
              {isPaymentCompleted 
                ? 'Your payment has been processed successfully.'
                : 'We are processing your payment. Please wait a moment.'
              }
            </p>
          </div>
        </div>

        {/* Status Alert */}
        {!isPaymentCompleted && (
          <Alert className="mb-6">
            <Clock className="h-4 w-4" />
            <AlertDescription>
              Your payment is being processed. This page will automatically update when the payment is complete.
              <Button 
                variant="link" 
                onClick={handleRefresh} 
                disabled={isRefreshing}
                className="ml-2 p-0 h-auto"
              >
                {isRefreshing ? 'Refreshing...' : 'Refresh now'}
              </Button>
            </AlertDescription>
          </Alert>
        )}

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
              <CardTitle className="flex items-center justify-between">
                Payment Details
                {paymentDetails && (
                  <Badge className={`${getPaymentStatusColor(paymentDetails.payment_status)} border`}>
                    {bookingService.utils.getPaymentStatusDisplayText(paymentDetails.payment_status)}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {paymentDetails ? (
                <>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Amount</label>
                    <p className="text-2xl font-bold text-gray-900">
                      ₱{paymentDetails.amount?.toLocaleString()}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-600">Duration</label>
                    <p className="text-gray-900">{paymentDetails.days} day(s)</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-600">Platform Fee</label>
                    <p className="text-gray-900">₱{paymentDetails.fee_amount?.toLocaleString()}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-600">Net Amount</label>
                    <p className="text-gray-900">₱{paymentDetails.net_amount?.toLocaleString()}</p>
                  </div>
                  
                  {sessionId && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Session ID</label>
                      <p className="text-xs text-gray-500 font-mono break-all">{sessionId}</p>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-gray-500">Payment details not available</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Next Steps */}
        {isPaymentCompleted && (
          <Card className="mt-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">What's Next?</h3>
              {isAwaitingApproval ? (
                <div className="space-y-3">
                  <p className="text-gray-600">
                    Your payment has been processed successfully! The vehicle owner will now review and approve your booking.
                  </p>
                  <p className="text-gray-600">
                    You'll receive a notification once your booking is confirmed or if the owner needs additional information.
                  </p>
                  <div className="flex gap-3 mt-4">
                    <Button onClick={() => router.push('/user/bookings')}>
                      View My Bookings
                    </Button>
                    <Button variant="outline" onClick={handleRefresh}>
                      Refresh Status
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-gray-600">
                    Your booking status has been updated. Check your bookings page for the latest information.
                  </p>
                  <Button onClick={() => router.push('/user/bookings')}>
                    View My Bookings
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Auto-refresh for pending payments */}
        {!isPaymentCompleted && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500 mb-4">
              This page will automatically refresh every 10 seconds to check for payment updates.
            </p>
            <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing}>
              {isRefreshing ? 'Refreshing...' : 'Refresh Now'}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
