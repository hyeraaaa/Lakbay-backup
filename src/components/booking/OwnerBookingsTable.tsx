"use client"

import type React from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Car, CheckCircle, Clock, XCircle, AlertCircle, MapPin } from "lucide-react"
import Image from "next/image"
import { bookingService, BookingStatus, PaymentStatus } from "@/services/bookingServices"
import { getImageUrl, getPrimaryImage } from "@/lib/imageUtils"

type Booking = any

type Props = {
  isLoading: boolean
  bookings?: Booking[] | null
  searchQuery: string
  statusFilter: BookingStatus | "all"
  onClearFilters: () => void
  onAction: (action: string, bookingId: number) => void
  actionLoading: Record<string, boolean>
}

const getStatusConfig = (status: BookingStatus) => {
  const configs = {
    [BookingStatus.PENDING_PAYMENT]: {
      color: "bg-amber-50 text-amber-700 border-amber-200",
      icon: AlertCircle,
      iconColor: "text-amber-600",
    },
    [BookingStatus.AWAITING_OWNER_APPROVAL]: {
      color: "bg-blue-50 text-blue-700 border-blue-200",
      icon: Clock,
      iconColor: "text-blue-600",
    },
    [BookingStatus.CONFIRMED]: {
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: CheckCircle,
      iconColor: "text-emerald-600",
    },
    [BookingStatus.ON_GOING]: {
      color: "bg-purple-50 text-purple-700 border-purple-200",
      icon: Car,
      iconColor: "text-purple-600",
    },
    [BookingStatus.CANCELED]: {
      color: "bg-red-50 text-red-700 border-red-200",
      icon: XCircle,
      iconColor: "text-red-600",
    },
    [BookingStatus.COMPLETED]: {
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: CheckCircle,
      iconColor: "text-emerald-600",
    },
  }
  return configs[status] || configs[BookingStatus.PENDING_PAYMENT]
}

const getPaymentStatusConfig = (status: PaymentStatus) => {
  const configs = {
    [PaymentStatus.PENDING]: { color: "bg-amber-50 text-amber-700 border-amber-200" },
    [PaymentStatus.COMPLETED]: { color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    [PaymentStatus.DENIED]: { color: "bg-red-50 text-red-700 border-red-200" },
    [PaymentStatus.REFUNDED]: { color: "bg-blue-50 text-blue-700 border-blue-200" },
    [PaymentStatus.PARTIALLY_REFUNDED]: { color: "bg-orange-50 text-orange-700 border-orange-200" },
    [PaymentStatus.EXPIRED]: { color: "bg-slate-50 text-slate-700 border-slate-200" },
  }
  return configs[status] || configs[PaymentStatus.PENDING]
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

const calculateTotalAmount = (booking: any) => {
  if (!booking?.payment_details || booking.payment_details.length === 0) return 0
  const payment = booking.payment_details[0]
  return payment?.amount || 0
}

export const OwnerBookingsTable: React.FC<Props> = ({
  isLoading,
  bookings,
  searchQuery,
  statusFilter,
  onClearFilters,
  onAction,
  actionLoading,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white border border-border rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
          <Skeleton className="h-6 w-48" />
        </div>
        <div className="divide-y divide-gray-200">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <Skeleton className="h-4 w-20 mb-1" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-8 w-20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!bookings || bookings.length === 0) {
    return (
      <div className="bg-white border border-border rounded-lg">
        <div className="py-12 text-center">
          <div className="w-12 h-12 mx-auto mb-4 bg-gray-100 rounded-lg flex items-center justify-center">
            <Car className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
          <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
            {searchQuery || statusFilter !== "all"
              ? "Try adjusting your search criteria or filters to find what you're looking for."
              : "You don't have any bookings yet. Once customers start booking your vehicles, they'll appear here."}
          </p>
          {(searchQuery || statusFilter !== "all") && (
            <Button variant="outline" onClick={onClearFilters} size="sm">
              Clear Filters
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white border border-border rounded-lg overflow-hidden">
      <div className="divide-y divide-gray-200">
        {bookings.map((booking: any) => {
          const statusConfig = getStatusConfig(booking.status)
          const StatusIcon = statusConfig.icon
          const paymentConfig = booking.payment_details?.[0]
            ? getPaymentStatusConfig(booking.payment_details[0].payment_status)
            : null

          return (
            <div key={booking.booking_id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                {/* Left section - Customer and Vehicle */}
                <div className="flex items-center space-x-4 flex-1 min-w-0">
                  <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    {(() => {
                      const primaryImage = getPrimaryImage(booking.vehicle?.vehicle_images)
                      const imageUrl = getImageUrl(primaryImage?.url)
                      return imageUrl ? (
                        <Image
                          src={imageUrl || "/placeholder.svg"}
                          alt={`${booking.vehicle?.brand || "Unknown"} ${booking.vehicle?.model || "Vehicle"}`}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-400">
                          <Car className="w-6 h-6" />
                        </div>
                      )
                    })()}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h3 className="font-medium text-gray-900 truncate">
                      {booking.users?.first_name} {booking.users?.last_name}
                    </h3>
                    <p className="text-sm text-gray-600 truncate">
                      <span className="text-xs text-gray-500 mr-1">Vehicle:</span>
                      {booking.vehicle?.brand} {booking.vehicle?.model} ({booking.vehicle?.year})
                    </p>
                    <div className="hidden sm:flex items-center gap-3 text-sm text-gray-600 min-w-0">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-xs text-gray-500 mr-1">Pickup:</span>
                        <MapPin className="w-3 h-3" />
                        <span className="truncate max-w-[14rem]">{booking.pick_up_location}</span>
                      </div>
                      <span className="text-gray-400">•</span>
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-xs text-gray-500 mr-1">Drop-off:</span>
                        <MapPin className="w-3 h-3" />
                        <span className="truncate max-w-[14rem]">{booking.drop_off_location}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right section - Details, Status, Actions */}
                <div className="flex items-center space-x-6 flex-shrink-0">
                  {/* Booking Period */}
                  <div className="hidden md:block text-right min-w-0 text-sm">
                    <span className="text-xs text-gray-500 mr-1">Period:</span>
                    <span className="font-medium text-gray-900">{formatDate(booking.start_date)}</span>
                    <span className="text-gray-500"> to {formatDate(booking.end_date)}</span>
                  </div>

                  {/* Amount */}
                  <div className="text-right min-w-0 text-sm">
                    <div>
                      <span className="text-xs text-gray-500 mr-1">Total:</span>
                      <span className="font-semibold text-gray-900">₱{calculateTotalAmount(booking).toLocaleString()}</span>
                    </div>
                    <div className="text-xs text-gray-600">
                      <span className="text-[11px] text-gray-500 mr-1">Rate:</span>
                      ₱{booking.vehicle?.rate_per_day || 0}/day
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex flex-col gap-1 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">Status:</span>
                      <Badge className={`${statusConfig.color} border text-[11px] px-2 py-0.5 w-fit`}>
                        <StatusIcon className={`w-3 h-3 mr-1 ${statusConfig.iconColor}`} />
                        {bookingService.utils.getStatusDisplayText(booking.status)}
                      </Badge>
                    </div>
                    {paymentConfig && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Payment:</span>
                        <Badge className={`${paymentConfig.color} border text-[11px] px-2 py-0.5 w-fit`}>
                          {bookingService.utils.getPaymentStatusDisplayText(booking.payment_details[0].payment_status)}
                        </Badge>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {booking.status === BookingStatus.AWAITING_OWNER_APPROVAL && (
                      <Button
                        size="sm"
                        onClick={() => onAction("approve", booking.booking_id)}
                        disabled={actionLoading[`approve-${booking.booking_id}`]}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 h-8 px-3 text-xs"
                      >
                        {actionLoading[`approve-${booking.booking_id}`] ? "Approving..." : "Approve"}
                      </Button>
                    )}
                    {booking.status === BookingStatus.CONFIRMED && (
                      <Button
                        size="sm"
                        onClick={() => onAction("checkout", booking.booking_id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white h-8 px-3 text-xs"
                      >
                        Check Out
                      </Button>
                    )}
                    {booking.status === BookingStatus.ON_GOING && (
                      <Button
                        size="sm"
                        onClick={() => onAction("checkin", booking.booking_id)}
                        className="bg-purple-600 hover:bg-purple-700 text-white h-8 px-3 text-xs"
                      >
                        Check In
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default OwnerBookingsTable
