"use client"

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreditCard, Star } from 'lucide-react';
import { Booking, BookingStatus } from '@/services/bookingServices';
import { bookingService } from '@/services/bookingServices';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';

interface BookingActionsCardProps {
  booking: Booking;
  onAction: (action: string) => void;
}

export default function BookingActionsCard({ booking, onAction }: BookingActionsCardProps) {
  const canCancel = bookingService.utils.canCancelBooking(booking);
  const canReview = bookingService.utils.canReviewBooking(booking, booking.user_id);
  const canCheckIn = bookingService.utils.canCheckIn(booking, booking.user_id);
  const canEndEarly = bookingService.utils.canEndEarly(booking, booking.user_id);

  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Review dialog state
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState<number>(0);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Don't show actions if booking is cancelled
  if (booking.status === BookingStatus.CANCELED) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {booking.status === BookingStatus.PENDING_PAYMENT && (
          <Button
            onClick={() => onAction('pay')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <CreditCard className="w-4 h-4 mr-2" />
            Pay Now
          </Button>
        )}

        {canCancel && (
          <AlertDialog open={isCancelOpen} onOpenChange={setIsCancelOpen}>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full text-red-600 border-red-200 hover:bg-red-50"
              >
                Cancel Booking
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel booking</AlertDialogTitle>
                <AlertDialogDescription>
                  Please provide a reason for cancellation. This may impact your refund eligibility.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="space-y-2">
                <Textarea
                  placeholder="Reason for cancellation"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
                {error && (
                  <p className="text-sm text-red-600">
                    {error}
                  </p>
                )}
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isSubmitting}>Back</AlertDialogCancel>
                <AlertDialogAction
                  disabled={isSubmitting || cancelReason.trim().length === 0}
                  onClick={async () => {
                    setError(null);
                    setIsSubmitting(true);
                    try {
                      await bookingService.cancelBooking(booking.booking_id, cancelReason.trim());
                      setIsCancelOpen(false);
                      setCancelReason('');
                      onAction('cancelled');
                    } catch (e: any) {
                      setError(e?.message || 'Failed to cancel booking');
                    } finally {
                      setIsSubmitting(false);
                    }
                  }}
                >
                  {isSubmitting ? 'Cancelling...' : 'Confirm Cancel'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        {canCheckIn && (
          <Button
            onClick={() => onAction('check-in')}
            className="w-full bg-green-600 hover:bg-green-700 text-white"
          >
            Check In
          </Button>
        )}

        {canEndEarly && (
          <Button
            onClick={() => onAction('end-early')}
            variant="outline"
            className="w-full text-orange-600 border-orange-200 hover:bg-orange-50"
          >
            End Early
          </Button>
        )}

        {canReview && (
          <AlertDialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full text-yellow-600 border-yellow-200 hover:bg-yellow-50"
              >
                <Star className="w-4 h-4 mr-2" />
                Leave Review
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Leave a review</AlertDialogTitle>
                <AlertDialogDescription>
                  Rate your trip and share any feedback. Ratings help hosts and future renters.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  {[...Array(5)].map((_, index) => {
                    const starIndex = index + 1;
                    const isActive = starIndex <= reviewRating;
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setReviewRating(starIndex)}
                        className="p-0 m-0"
                        aria-label={`Rate ${starIndex} star${starIndex > 1 ? 's' : ''}`}
                      >
                        <Star className={`w-6 h-6 ${isActive ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-sm font-medium">{reviewRating}/5</span>
                </div>
                <Textarea
                  placeholder="Share details about your experience (optional)"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                />
                {reviewError && (
                  <p className="text-sm text-red-600">{reviewError}</p>
                )}
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={reviewSubmitting}>Back</AlertDialogCancel>
                <AlertDialogAction
                  disabled={reviewSubmitting || reviewRating < 1}
                  onClick={async () => {
                    setReviewError(null);
                    setReviewSubmitting(true);
                    try {
                      await bookingService.leaveReview(booking.booking_id, {
                        rating: reviewRating,
                        comment: reviewComment.trim() || undefined,
                      });
                      setIsReviewOpen(false);
                      setReviewRating(0);
                      setReviewComment('');
                      onAction('reviewed');
                    } catch (e: any) {
                      setReviewError(e?.message || 'Failed to submit review');
                    } finally {
                      setReviewSubmitting(false);
                    }
                  }}
                >
                  {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </CardContent>
    </Card>
  );
}
