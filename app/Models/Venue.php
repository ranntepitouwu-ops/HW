<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $slug
 * @property string|null $description
 * @property string $address
 * @property string $city
 * @property string|null $postal_code
 * @property string|null $phone
 * @property string|null $email
 * @property string|null $image_url
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'name',
    'slug',
    'description',
    'address',
    'city',
    'postal_code',
    'phone',
    'email',
    'image_url',
    'is_active',
])]
class Venue extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<Court, $this>
     */
    public function courts(): HasMany
    {
        return $this->hasMany(Court::class)->orderBy('sort_order')->orderBy('name');
    }

    /**
     * @return HasMany<VenueOpeningHour, $this>
     */
    public function openingHours(): HasMany
    {
        return $this->hasMany(VenueOpeningHour::class)->orderBy('day_of_week');
    }

    /**
     * @return HasManyThrough<Booking, Court, $this>
     */
    public function bookings(): HasManyThrough
    {
        return $this->hasManyThrough(Booking::class, Court::class);
    }

    public function openingHourForDay(int $dayOfWeek): ?VenueOpeningHour
    {
        return $this->openingHours->firstWhere('day_of_week', $dayOfWeek);
    }
}
