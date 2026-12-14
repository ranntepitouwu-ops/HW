<?php

namespace Database\Factories;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Court;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    protected $model = Booking::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $date = now()->addDays(fake()->numberBetween(1, 7))->format('Y-m-d');
        $hour = fake()->numberBetween(8, 20);
        $startTime = sprintf('%02d:00', $hour);
        $endTime = sprintf('%02d:00', $hour + 1);

        return [
            'reference' => 'SMP-'.now()->format('Ymd').'-'.Str::upper(Str::random(4)),
            'user_id' => User::factory(),
            'court_id' => Court::factory(),
            'booking_date' => $date,
            'start_time' => $startTime,
            'end_time' => $endTime,
            'duration_minutes' => 60,
            'hourly_rate_cents' => 2400,
            'total_price_cents' => 2400,
            'status' => BookingStatus::Confirmed,
            'notes' => null,
        ];
    }
}
