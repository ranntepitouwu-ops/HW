<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $slot_duration_minutes
 * @property int $min_advance_hours
 * @property int $max_advance_days
 * @property int $max_bookings_per_day
 * @property int $cancellation_cutoff_hours
 * @property bool $allow_customer_cancellation
 * @property bool $auto_confirm_bookings
 * @property string $currency
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'slot_duration_minutes',
    'min_advance_hours',
    'max_advance_days',
    'max_bookings_per_day',
    'cancellation_cutoff_hours',
    'allow_customer_cancellation',
    'auto_confirm_bookings',
    'currency',
])]
class BookingSetting extends Model
{
    protected function casts(): array
    {
        return [
            'slot_duration_minutes' => 'integer',
            'min_advance_hours' => 'integer',
            'max_advance_days' => 'integer',
            'max_bookings_per_day' => 'integer',
            'cancellation_cutoff_hours' => 'integer',
            'allow_customer_cancellation' => 'boolean',
            'auto_confirm_bookings' => 'boolean',
        ];
    }

    public static function current(): self
    {
        return self::query()->firstOrCreate(
            ['id' => 1],
            [
                'slot_duration_minutes' => 60,
                'min_advance_hours' => 1,
                'max_advance_days' => 30,
                'max_bookings_per_day' => 3,
                'cancellation_cutoff_hours' => 12,
                'allow_customer_cancellation' => true,
                'auto_confirm_bookings' => true,
                'currency' => 'USD',
            ],
        );
    }
}
