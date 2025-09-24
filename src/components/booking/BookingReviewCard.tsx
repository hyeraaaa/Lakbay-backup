"use client"

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star } from 'lucide-react';
import { Booking } from '@/services/bookingServices';

interface BookingReviewCardProps {
  booking: Booking;
}

export default function BookingReviewCard({ booking }: BookingReviewCardProps) {
  // Don't show if no reviews
  if (!booking.reviews || booking.reviews.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
          Your Review
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${i < (booking.reviews[0]?.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
              />
            ))}
            <span className="ml-2 font-medium">{booking.reviews[0]?.rating || 0}/5</span>
          </div>
          {booking.reviews[0]?.comment && (
            <p className="text-gray-700 italic">"{booking.reviews[0].comment}"</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

