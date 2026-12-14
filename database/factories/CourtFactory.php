<?php

namespace Database\Factories;

use App\Enums\CourtStatus;
use App\Models\Court;
use App\Models\Venue;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Court>
 */
class CourtFactory extends Factory
{
    protected $model = Court::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = 'Court '.fake()->numberBetween(1, 12);

        return [
            'venue_id' => Venue::factory(),
            'name' => $name,
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(4)),
            'surface_type' => fake()->randomElement(['BWF Pro Mat', 'Maple Hardwood', 'Synthetic PVC']),
            'is_indoor' => true,
            'hourly_rate_cents' => fake()->randomElement([1800, 2200, 2600, 3200]),
            'description' => fake()->paragraph(),
            'rules' => "Non-marking court shoes required.\nNo food or open drinks on the court surface.\nArrive 10 minutes prior to your slot.",
            'status' => CourtStatus::Active,
            'sort_order' => 0,
        ];
    }
}
