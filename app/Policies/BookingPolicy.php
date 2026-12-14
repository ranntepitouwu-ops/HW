<?php

namespace App\Policies;

use App\Models\Booking;
use App\Models\BookingSetting;
use App\Models\User;

class BookingPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    public function view(User $user, Booking $booking): bool
    {
        return $user->isAdmin() || $booking->user_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->is_active;
    }

    public function confirm(User $user, Booking $booking): bool
    {
        return $user->isAdmin();
    }

    public function cancel(User $user, Booking $booking): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isAdmin()) {
            return $booking->canBeCancelledBy($user, BookingSetting::current());
        }

        return $booking->user_id === $user->id
            && $booking->canBeCancelledBy($user, BookingSetting::current());
    }
}
