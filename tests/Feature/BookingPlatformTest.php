<?php

use App\Enums\BookingStatus;
use App\Enums\CourtStatus;
use App\Models\Booking;
use App\Models\BookingSetting;
use App\Models\Court;
use App\Models\Facility;
use App\Models\User;
use App\Models\Venue;
use App\Models\VenueOpeningHour;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function seedCourtWithHours(int $rateCents = 2500): Court
{
    BookingSetting::current();

    $venue = Venue::factory()->create([
        'name' => 'Metro Badminton Center',
        'city' => 'Downtown',
        'is_active' => true,
    ]);

    foreach (range(0, 6) as $day) {
        VenueOpeningHour::query()->create([
            'venue_id' => $venue->id,
            'day_of_week' => $day,
            'open_time' => '07:00',
            'close_time' => '22:00',
            'is_closed' => false,
        ]);
    }

    return Court::factory()->create([
        'venue_id' => $venue->id,
        'name' => 'Court Alpha',
        'hourly_rate_cents' => $rateCents,
        'status' => CourtStatus::Active,
    ]);
}

it('renders the landing page and court discovery filters', function () {
    $this->seed(DatabaseSeeder::class);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->has('featuredCourts', 6)
            ->has('venues', 3),
        );

    $this->get('/courts?location=Downtown&max_price=30')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('courts/index')
            ->has('courts', 2),
        );

    $facility = Facility::query()->where('slug', 'digital-scoreboard')->firstOrFail();

    $this->get('/courts?facilities[]='.$facility->slug)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('courts/index')
            ->has('courts', 2),
        );
});

it('prevents double bookings and creates booking with unique reference', function () {
    $court = seedCourtWithHours(2800);
    $playerOne = User::factory()->create();
    $playerTwo = User::factory()->create();
    $date = now()->addDays(2)->format('Y-m-d');

    $response = $this->actingAs($playerOne)->post(route('bookings.store'), [
        'court_id' => $court->id,
        'booking_date' => $date,
        'start_time' => '18:00',
        'slots_count' => 2,
        'notes' => 'Doubles match',
    ]);

    $booking = Booking::query()->firstOrFail();
    $response->assertRedirect(route('bookings.show', $booking));

    expect($booking->reference)->toStartWith('SMP-');
    expect($booking->total_price_cents)->toBe(5600);
    expect($booking->end_time)->toBe('20:00');
    expect($booking->status)->toBe(BookingStatus::Confirmed);

    // Overlapping slot 19:00 must fail
    $overlapResponse = $this->actingAs($playerTwo)
        ->from("/courts/{$court->id}")
        ->post(route('bookings.store'), [
            'court_id' => $court->id,
            'booking_date' => $date,
            'start_time' => '19:00',
            'slots_count' => 1,
        ]);

    $overlapResponse->assertSessionHasErrors('start_time');
    expect(Booking::query()->count())->toBe(1);
});

it('enforces booking ownership and cancellation cutoff rules', function () {
    $court = seedCourtWithHours();
    $owner = User::factory()->create();
    $otherCustomer = User::factory()->create();

    $settings = BookingSetting::current();
    $settings->update([
        'allow_customer_cancellation' => true,
        'cancellation_cutoff_hours' => 12,
    ]);

    // Booking 2 days out -> cancellable by owner
    $futureBooking = Booking::factory()->create([
        'user_id' => $owner->id,
        'court_id' => $court->id,
        'booking_date' => now()->addDays(2)->format('Y-m-d'),
        'start_time' => '18:00',
        'end_time' => '19:00',
        'status' => BookingStatus::Confirmed,
    ]);

    $this->actingAs($otherCustomer)
        ->get(route('bookings.show', $futureBooking))
        ->assertForbidden();

    $this->actingAs($otherCustomer)
        ->post(route('bookings.cancel', $futureBooking))
        ->assertForbidden();

    $this->actingAs($owner)
        ->post(route('bookings.cancel', $futureBooking), [
            'reason' => 'Change of plans',
        ])
        ->assertRedirect();

    expect($futureBooking->refresh()->status)->toBe(BookingStatus::Cancelled);

    // Booking 2 hours from now -> blocked by 12h cutoff
    $soonStart = now()->addHours(2);
    $soonBooking = Booking::factory()->create([
        'user_id' => $owner->id,
        'court_id' => $court->id,
        'booking_date' => $soonStart->format('Y-m-d'),
        'start_time' => $soonStart->format('H:i'),
        'end_time' => $soonStart->addHour()->format('H:i'),
        'status' => BookingStatus::Confirmed,
    ]);

    $this->actingAs($owner)
        ->post(route('bookings.cancel', $soonBooking))
        ->assertForbidden();

    expect($soonBooking->refresh()->status)->toBe(BookingStatus::Confirmed);
});

it('restricts admin routes to administrators and supports admin operations', function () {
    $this->seed(DatabaseSeeder::class);

    $customer = User::query()->where('email', 'customer@smashpoint.test')->firstOrFail();
    $admin = User::query()->where('email', 'admin@smashpoint.test')->firstOrFail();

    $this->actingAs($customer)
        ->get(route('admin.dashboard'))
        ->assertForbidden();

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/dashboard'));

    // Confirm a pending booking as admin
    $pending = Booking::query()->where('status', BookingStatus::Pending)->firstOrFail();
    $this->actingAs($admin)
        ->post(route('admin.bookings.confirm', $pending))
        ->assertRedirect();
    expect($pending->refresh()->status)->toBe(BookingStatus::Confirmed);

    // Update booking rules
    $this->actingAs($admin)
        ->put(route('admin.settings.update'), [
            'slot_duration_minutes' => 60,
            'min_advance_hours' => 2,
            'max_advance_days' => 45,
            'max_bookings_per_day' => 4,
            'cancellation_cutoff_hours' => 6,
            'allow_customer_cancellation' => true,
            'auto_confirm_bookings' => false,
            'currency' => 'USD',
        ])
        ->assertSessionHasNoErrors();

    $settings = BookingSetting::current();
    expect($settings->max_advance_days)->toBe(45);
    expect($settings->auto_confirm_bookings)->toBeFalse();
});

it('registers and updates user phone numbers', function () {
    $this->post(route('register.store'), [
        'name' => 'Taylor Smash',
        'email' => 'taylor@example.com',
        'phone' => '+1 (555) 777-8899',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertRedirect(route('dashboard', absolute: false));

    $user = User::query()->where('email', 'taylor@example.com')->firstOrFail();
    expect($user->phone)->toBe('+1 (555) 777-8899');

    $this->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Taylor Updated',
            'email' => 'taylor@example.com',
            'phone' => '+1 (555) 999-0000',
        ])
        ->assertSessionHasNoErrors();

    expect($user->refresh()->phone)->toBe('+1 (555) 999-0000');
});
