<?php

namespace App\Models;

use App\Enums\BookingStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $reference
 * @property int $user_id
 * @property int $court_id
 * @property Carbon $booking_date
 * @property string $start_time
 * @property string $end_time
 * @property int $duration_minutes
 * @property int $hourly_rate_cents
 * @property int $total_price_cents
 * @property BookingStatus $status
 * @property string|null $notes
 * @property Carbon|null $cancelled_at
 * @property string|null $cancellation_reason
 * @property int|null $cancelled_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'reference',
    'user_id',
    'court_id',
    'booking_date',
    'start_time',
    'end_time',
    'duration_minutes',
    'hourly_rate_cents',
    'total_price_cents',
    'status',
    'notes',
    'cancelled_at',
    'cancellation_reason',
    'cancelled_by',
])]
class Booking extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'booking_date' => 'date:Y-m-d',
            'duration_minutes' => 'integer',
            'hourly_rate_cents' => 'integer',
            'total_price_cents' => 'integer',
            'status' => BookingStatus::class,
            'cancelled_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Court, $this>
     */
    public function court(): BelongsTo
    {
        return $this->belongsTo(Court::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function cancelledByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cancelled_by');
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeBlocking(Builder $query): Builder
    {
        return $query->whereIn('status', [
            BookingStatus::Pending->value,
            BookingStatus::Confirmed->value,
            BookingStatus::Completed->value,
        ]);
    }

    public function startsAt(): CarbonImmutable
    {
        return CarbonImmutable::parse($this->booking_date->format('Y-m-d').' '.$this->start_time);
    }

    public function endsAt(): CarbonImmutable
    {
        return CarbonImmutable::parse($this->booking_date->format('Y-m-d').' '.$this->end_time);
    }

    public function cancellationDeadline(BookingSetting $settings): CarbonImmutable
    {
        return $this->startsAt()->subHours($settings->cancellation_cutoff_hours);
    }

    public function cancellationBlockedReason(User $actor, BookingSetting $settings): ?string
    {
        if ($this->status === BookingStatus::Cancelled) {
            return 'This booking has already been cancelled.';
        }

        if ($this->status === BookingStatus::Completed) {
            return 'Completed bookings cannot be cancelled.';
        }

        if ($actor->isAdmin()) {
            return null;
        }

        if ($this->user_id !== $actor->id) {
            return 'You do not have permission to cancel this booking.';
        }

        if (! $settings->allow_customer_cancellation) {
            return 'Self-service cancellations are currently disabled. Please contact support.';
        }

        if ($this->startsAt()->isPast()) {
            return 'This booking has already started or passed.';
        }

        if (now()->greaterThan($this->cancellationDeadline($settings))) {
            return sprintf(
                'Cancellations must be made at least %d %s before start time.',
                $settings->cancellation_cutoff_hours,
                $settings->cancellation_cutoff_hours === 1 ? 'hour' : 'hours',
            );
        }

        return null;
    }

    public function canBeCancelledBy(User $actor, BookingSetting $settings): bool
    {
        return $this->cancellationBlockedReason($actor, $settings) === null;
    }
}
