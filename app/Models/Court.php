<?php

namespace App\Models;

use App\Enums\CourtStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $venue_id
 * @property string $name
 * @property string $slug
 * @property string $surface_type
 * @property bool $is_indoor
 * @property int $hourly_rate_cents
 * @property string|null $description
 * @property string|null $rules
 * @property CourtStatus $status
 * @property int $sort_order
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'venue_id',
    'name',
    'slug',
    'surface_type',
    'is_indoor',
    'hourly_rate_cents',
    'description',
    'rules',
    'status',
    'sort_order',
])]
class Court extends Model
{
    /** @use HasFactory<Factory<self>> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'is_indoor' => 'boolean',
            'hourly_rate_cents' => 'integer',
            'status' => CourtStatus::class,
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Venue, $this>
     */
    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    /**
     * @return BelongsToMany<Facility, $this>
     */
    public function facilities(): BelongsToMany
    {
        return $this->belongsToMany(Facility::class)->orderBy('name');
    }

    /**
     * @return HasMany<CourtPhoto, $this>
     */
    public function photos(): HasMany
    {
        return $this->hasMany(CourtPhoto::class)->orderByDesc('is_primary')->orderBy('sort_order');
    }

    /**
     * @return HasMany<Booking, $this>
     */
    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function isAvailableForBooking(): bool
    {
        return $this->status === CourtStatus::Active && ($this->venue->is_active ?? false);
    }

    public function primaryPhotoUrl(): string
    {
        $primary = $this->photos->firstWhere('is_primary', true) ?? $this->photos->first();

        return $primary->url ?? '/images/courts/court-bwf-pro.svg';
    }
}
