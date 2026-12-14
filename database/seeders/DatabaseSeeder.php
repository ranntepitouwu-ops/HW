<?php

namespace Database\Seeders;

use App\Enums\BookingStatus;
use App\Enums\CourtStatus;
use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\BookingSetting;
use App\Models\Court;
use App\Models\CourtPhoto;
use App\Models\Facility;
use App\Models\User;
use App\Models\Venue;
use App\Models\VenueOpeningHour;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        BookingSetting::current();

        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@smashpoint.test'],
            [
                'name' => 'Alex Morgan',
                'phone' => '+1 (555) 201-8800',
                'role' => UserRole::Admin,
                'is_active' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ],
        );

        $jordan = User::query()->updateOrCreate(
            ['email' => 'customer@smashpoint.test'],
            [
                'name' => 'Jordan Lee',
                'phone' => '+1 (555) 340-1122',
                'role' => UserRole::Customer,
                'is_active' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ],
        );

        $maya = User::query()->updateOrCreate(
            ['email' => 'maya@smashpoint.test'],
            [
                'name' => 'Maya Lin',
                'phone' => '+1 (555) 488-7731',
                'role' => UserRole::Customer,
                'is_active' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ],
        );

        $liam = User::query()->updateOrCreate(
            ['email' => 'liam@smashpoint.test'],
            [
                'name' => 'Liam Patel',
                'phone' => '+1 (555) 612-9405',
                'role' => UserRole::Customer,
                'is_active' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ],
        );

        $facilitiesData = [
            ['name' => 'Air Conditioning', 'icon' => 'snowflake', 'description' => 'Draft-free climate control tuned for shuttle flight stability.'],
            ['name' => 'Free Parking', 'icon' => 'car', 'description' => 'Dedicated on-site vehicle and bike parking for players.'],
            ['name' => 'Showers & Lockers', 'icon' => 'shower-head', 'description' => 'Private changing suites, hot showers, and digital lockers.'],
            ['name' => 'Pro Shop & Stringing', 'icon' => 'shopping-bag', 'description' => 'Same-day racket restringing, grips, and feather shuttles.'],
            ['name' => 'Cafe & Hydration', 'icon' => 'coffee', 'description' => 'Electrolyte bar, espresso, and post-match recovery snacks.'],
            ['name' => 'High-Speed Wi-Fi', 'icon' => 'wifi', 'description' => 'Complimentary gigabit Wi-Fi in lounges and spectator zones.'],
            ['name' => 'Digital Scoreboard', 'icon' => 'trophy', 'description' => 'Courtside tablet scoring and match timer display.'],
            ['name' => 'Racket Rental', 'icon' => 'sparkles', 'description' => 'Graphite performance rackets available at reception.'],
        ];

        $facilities = collect($facilitiesData)->mapWithKeys(function (array $item) {
            $facility = Facility::query()->updateOrCreate(
                ['slug' => Str::slug($item['name'])],
                [
                    'name' => $item['name'],
                    'icon' => $item['icon'],
                    'description' => $item['description'],
                ],
            );

            return [$facility->slug => $facility];
        });

        $venuesSeed = [
            [
                'name' => 'SmashPoint Central Arena',
                'slug' => 'smashpoint-central-arena',
                'description' => 'Flagship 12-meter high-clearance tournament hall with anti-glare LED arrays, BWF-certified courts, and a full pro stringing bar.',
                'address' => '420 Shuttle Way, Suite 100',
                'city' => 'Downtown',
                'postal_code' => '10012',
                'phone' => '+1 (555) 810-4000',
                'email' => 'central@smashpoint.test',
                'image_url' => '/images/courts/venue-arena.svg',
                'hours' => [
                    0 => ['07:00', '22:00', false],
                    1 => ['06:00', '23:00', false],
                    2 => ['06:00', '23:00', false],
                    3 => ['06:00', '23:00', false],
                    4 => ['06:00', '23:00', false],
                    5 => ['06:00', '23:00', false],
                    6 => ['07:00', '23:00', false],
                ],
                'courts' => [
                    [
                        'name' => 'Championship Court 1',
                        'surface_type' => 'BWF Pro Mat',
                        'is_indoor' => true,
                        'hourly_rate_cents' => 3400,
                        'status' => CourtStatus::Active,
                        'description' => 'Our premier show court featuring Yonex-grade cushioned green tournament mats, wide run-off zones, and zero-draft diffuser vents.',
                        'rules' => "Non-marking gum-rubber court shoes strictly required.\nMaximum 4 players on court during match play.\nNo food or uncapped beverages inside the playing perimeter.",
                        'facilities' => ['air-conditioning', 'free-parking', 'showers-lockers', 'pro-shop-stringing', 'cafe-hydration', 'digital-scoreboard'],
                        'photos' => [
                            ['/images/courts/court-arena-vip.svg', 'Championship Court 1 full tournament view', true],
                            ['/images/courts/court-bwf-pro.svg', 'BWF cushioned mat surface detail', false],
                            ['/images/courts/court-lounge-amenities.svg', 'Players lounge and stringing bar', false],
                        ],
                    ],
                    [
                        'name' => 'Arena Court 2',
                        'surface_type' => 'BWF Pro Mat',
                        'is_indoor' => true,
                        'hourly_rate_cents' => 2800,
                        'status' => CourtStatus::Active,
                        'description' => 'Tournament-spec indoor court ideal for competitive doubles, coaching sessions, and evening league play.',
                        'rules' => "Non-marking indoor shoes only.\nPlease clear shuttle tubes promptly at slot end.",
                        'facilities' => ['air-conditioning', 'free-parking', 'showers-lockers', 'pro-shop-stringing', 'high-speed-wi-fi'],
                        'photos' => [
                            ['/images/courts/court-bwf-pro.svg', 'Arena Court 2 green mat layout', true],
                            ['/images/courts/venue-arena.svg', 'Multi-court main hall overview', false],
                            ['/images/courts/court-lounge-amenities.svg', 'Locker & hydration zone', false],
                        ],
                    ],
                    [
                        'name' => 'Arena Court 3',
                        'surface_type' => 'Synthetic PVC',
                        'is_indoor' => true,
                        'hourly_rate_cents' => 2400,
                        'status' => CourtStatus::Active,
                        'description' => 'High-grip 7mm synthetic PVC court calibrated for fast footwork and casual rallies.',
                        'rules' => "Non-marking shoes required.\nCheck in at reception 10 minutes prior.",
                        'facilities' => ['air-conditioning', 'free-parking', 'showers-lockers', 'racket-rental'],
                        'photos' => [
                            ['/images/courts/court-synthetic-club.svg', 'Synthetic PVC blue pro court', true],
                            ['/images/courts/venue-arena.svg', 'Main hall spacing', false],
                        ],
                    ],
                ],
            ],
            [
                'name' => 'Harborview Badminton Club',
                'slug' => 'harborview-badminton-club',
                'description' => 'Boutique waterfront badminton club combining sprung Canadian maple courts with natural acoustic baffling and a specialty espresso bar.',
                'address' => '88 Pier Avenue',
                'city' => 'Waterfront',
                'postal_code' => '10208',
                'phone' => '+1 (555) 810-5500',
                'email' => 'harbor@smashpoint.test',
                'image_url' => '/images/courts/court-maple-hall.svg',
                'hours' => [
                    0 => ['08:00', '21:00', false],
                    1 => ['07:00', '22:00', false],
                    2 => ['07:00', '22:00', false],
                    3 => ['07:00', '22:00', false],
                    4 => ['07:00', '22:00', false],
                    5 => ['07:00', '22:00', false],
                    6 => ['07:00', '22:00', false],
                ],
                'courts' => [
                    [
                        'name' => 'Harbor Maple Court A',
                        'surface_type' => 'Maple Hardwood',
                        'is_indoor' => true,
                        'hourly_rate_cents' => 3000,
                        'status' => CourtStatus::Active,
                        'description' => 'Shock-absorbing sprung maple hardwood floor built for knee comfort during long singles and doubles sessions.',
                        'rules' => "Clean indoor court shoes only — no outdoor trainers.\nSweat towels encouraged on court.",
                        'facilities' => ['air-conditioning', 'showers-lockers', 'cafe-hydration', 'high-speed-wi-fi', 'racket-rental'],
                        'photos' => [
                            ['/images/courts/court-maple-hall.svg', 'Sprung maple hardwood court', true],
                            ['/images/courts/court-lounge-amenities.svg', 'Waterfront players lounge', false],
                        ],
                    ],
                    [
                        'name' => 'Harbor Maple Court B',
                        'surface_type' => 'Maple Hardwood',
                        'is_indoor' => true,
                        'hourly_rate_cents' => 2800,
                        'status' => CourtStatus::Active,
                        'description' => 'Bright acoustic-treated maple court with generous side-court spacing and digital scoring.',
                        'rules' => "Non-marking shoes required.\nMaximum 4 players per court.",
                        'facilities' => ['air-conditioning', 'showers-lockers', 'cafe-hydration', 'digital-scoreboard'],
                        'photos' => [
                            ['/images/courts/court-maple-hall.svg', 'Harbor Maple Court B', true],
                            ['/images/courts/court-bwf-pro.svg', 'Court lines and net setup', false],
                        ],
                    ],
                    [
                        'name' => 'Harbor Pro Mat C',
                        'surface_type' => 'BWF Pro Mat',
                        'is_indoor' => true,
                        'hourly_rate_cents' => 3200,
                        'status' => CourtStatus::Maintenance,
                        'description' => 'Championship green mat court currently undergoing scheduled net post and LED calibration.',
                        'rules' => 'Non-marking shoes required.',
                        'facilities' => ['air-conditioning', 'showers-lockers', 'pro-shop-stringing'],
                        'photos' => [
                            ['/images/courts/court-bwf-pro.svg', 'Harbor Pro Mat C', true],
                        ],
                    ],
                ],
            ],
            [
                'name' => 'Northside Athletic Hall',
                'slug' => 'northside-athletic-hall',
                'description' => 'Accessible neighborhood sports hall offering great hourly value, beginner-friendly racket rentals, and ample free parking.',
                'address' => '1550 Oakridge Blvd',
                'city' => 'Northside',
                'postal_code' => '10455',
                'phone' => '+1 (555) 810-7200',
                'email' => 'northside@smashpoint.test',
                'image_url' => '/images/courts/court-synthetic-club.svg',
                'hours' => [
                    0 => ['09:00', '20:00', false],
                    1 => ['07:00', '22:00', false],
                    2 => ['07:00', '22:00', false],
                    3 => ['07:00', '22:00', false],
                    4 => ['07:00', '22:00', false],
                    5 => ['07:00', '22:00', false],
                    6 => ['08:00', '22:00', false],
                ],
                'courts' => [
                    [
                        'name' => 'Northside Blue Court 1',
                        'surface_type' => 'Synthetic PVC',
                        'is_indoor' => true,
                        'hourly_rate_cents' => 2000,
                        'status' => CourtStatus::Active,
                        'description' => 'Clean, high-contrast blue PVC surface loved by local clubs, families, and weekend social groups.',
                        'rules' => "Non-marking shoes required.\nRacket rentals available at front desk.",
                        'facilities' => ['free-parking', 'high-speed-wi-fi', 'racket-rental', 'showers-lockers'],
                        'photos' => [
                            ['/images/courts/court-synthetic-club.svg', 'Northside Blue Court 1', true],
                            ['/images/courts/venue-arena.svg', 'Hall overview', false],
                        ],
                    ],
                    [
                        'name' => 'Northside Training Court 2',
                        'surface_type' => 'Synthetic PVC',
                        'is_indoor' => true,
                        'hourly_rate_cents' => 1800,
                        'status' => CourtStatus::Active,
                        'description' => 'Value-priced practice court ideal for footwork drills, multi-shuttle feeding, and casual singles.',
                        'rules' => "Non-marking shoes required.\nPlease collect shuttlecocks after drills.",
                        'facilities' => ['free-parking', 'high-speed-wi-fi', 'racket-rental'],
                        'photos' => [
                            ['/images/courts/court-synthetic-club.svg', 'Northside Training Court 2', true],
                            ['/images/courts/court-lounge-amenities.svg', 'Amenities & gear counter', false],
                        ],
                    ],
                ],
            ],
        ];

        $createdCourts = [];

        foreach ($venuesSeed as $venueData) {
            $venue = Venue::query()->updateOrCreate(
                ['slug' => $venueData['slug']],
                [
                    'name' => $venueData['name'],
                    'description' => $venueData['description'],
                    'address' => $venueData['address'],
                    'city' => $venueData['city'],
                    'postal_code' => $venueData['postal_code'],
                    'phone' => $venueData['phone'],
                    'email' => $venueData['email'],
                    'image_url' => $venueData['image_url'],
                    'is_active' => true,
                ],
            );

            foreach ($venueData['hours'] as $day => [$open, $close, $closed]) {
                VenueOpeningHour::query()->updateOrCreate(
                    ['venue_id' => $venue->id, 'day_of_week' => $day],
                    [
                        'open_time' => $open,
                        'close_time' => $close,
                        'is_closed' => $closed,
                    ],
                );
            }

            foreach ($venueData['courts'] as $index => $courtData) {
                $slug = Str::slug($courtData['name']);
                $court = Court::query()->updateOrCreate(
                    ['venue_id' => $venue->id, 'slug' => $slug],
                    [
                        'name' => $courtData['name'],
                        'surface_type' => $courtData['surface_type'],
                        'is_indoor' => $courtData['is_indoor'],
                        'hourly_rate_cents' => $courtData['hourly_rate_cents'],
                        'description' => $courtData['description'],
                        'rules' => $courtData['rules'],
                        'status' => $courtData['status'],
                        'sort_order' => $index + 1,
                    ],
                );

                $facilityIds = collect($courtData['facilities'])
                    ->map(fn (string $facilitySlug) => $facilities[$facilitySlug]->id)
                    ->all();
                $court->facilities()->sync($facilityIds);

                $court->photos()->delete();
                foreach ($courtData['photos'] as $photoIndex => [$url, $caption, $isPrimary]) {
                    CourtPhoto::query()->create([
                        'court_id' => $court->id,
                        'url' => $url,
                        'caption' => $caption,
                        'sort_order' => $photoIndex + 1,
                        'is_primary' => $isPrimary,
                    ]);
                }

                $createdCourts[$court->slug] = $court;
            }
        }

        // Seed realistic bookings (past completed, upcoming confirmed, pending, and cancelled)
        if (Booking::query()->count() === 0) {
            $today = now()->startOfDay();
            $court1 = $createdCourts['championship-court-1'];
            $court2 = $createdCourts['arena-court-2'];
            $court3 = $createdCourts['arena-court-3'];
            $harborA = $createdCourts['harbor-maple-court-a'];
            $north1 = $createdCourts['northside-blue-court-1'];

            $seedBookings = [
                [
                    'reference' => 'SMP-DEMO-1001',
                    'user_id' => $jordan->id,
                    'court_id' => $court1->id,
                    'booking_date' => $today->subDays(5)->format('Y-m-d'),
                    'start_time' => '18:00',
                    'end_time' => '19:00',
                    'duration_minutes' => 60,
                    'hourly_rate_cents' => $court1->hourly_rate_cents,
                    'total_price_cents' => $court1->hourly_rate_cents,
                    'status' => BookingStatus::Completed,
                    'notes' => 'Weekly doubles practice',
                ],
                [
                    'reference' => 'SMP-DEMO-1002',
                    'user_id' => $maya->id,
                    'court_id' => $harborA->id,
                    'booking_date' => $today->subDays(3)->format('Y-m-d'),
                    'start_time' => '19:00',
                    'end_time' => '21:00',
                    'duration_minutes' => 120,
                    'hourly_rate_cents' => $harborA->hourly_rate_cents,
                    'total_price_cents' => $harborA->hourly_rate_cents * 2,
                    'status' => BookingStatus::Completed,
                    'notes' => 'Club ladder match',
                ],
                [
                    'reference' => 'SMP-DEMO-1003',
                    'user_id' => $liam->id,
                    'court_id' => $north1->id,
                    'booking_date' => $today->subDays(1)->format('Y-m-d'),
                    'start_time' => '17:00',
                    'end_time' => '18:00',
                    'duration_minutes' => 60,
                    'hourly_rate_cents' => $north1->hourly_rate_cents,
                    'total_price_cents' => $north1->hourly_rate_cents,
                    'status' => BookingStatus::Completed,
                    'notes' => null,
                ],
                [
                    'reference' => 'SMP-DEMO-2001',
                    'user_id' => $jordan->id,
                    'court_id' => $court1->id,
                    'booking_date' => $today->addDays(1)->format('Y-m-d'),
                    'start_time' => '19:00',
                    'end_time' => '20:00',
                    'duration_minutes' => 60,
                    'hourly_rate_cents' => $court1->hourly_rate_cents,
                    'total_price_cents' => $court1->hourly_rate_cents,
                    'status' => BookingStatus::Confirmed,
                    'notes' => 'Singles sparring session',
                ],
                [
                    'reference' => 'SMP-DEMO-2002',
                    'user_id' => $jordan->id,
                    'court_id' => $harborA->id,
                    'booking_date' => $today->addDays(3)->format('Y-m-d'),
                    'start_time' => '18:00',
                    'end_time' => '20:00',
                    'duration_minutes' => 120,
                    'hourly_rate_cents' => $harborA->hourly_rate_cents,
                    'total_price_cents' => $harborA->hourly_rate_cents * 2,
                    'status' => BookingStatus::Confirmed,
                    'notes' => 'Mixed doubles group',
                ],
                [
                    'reference' => 'SMP-DEMO-2003',
                    'user_id' => $maya->id,
                    'court_id' => $court2->id,
                    'booking_date' => $today->addDays(1)->format('Y-m-d'),
                    'start_time' => '18:00',
                    'end_time' => '19:00',
                    'duration_minutes' => 60,
                    'hourly_rate_cents' => $court2->hourly_rate_cents,
                    'total_price_cents' => $court2->hourly_rate_cents,
                    'status' => BookingStatus::Pending,
                    'notes' => 'Awaiting coach confirmation',
                ],
                [
                    'reference' => 'SMP-DEMO-2004',
                    'user_id' => $liam->id,
                    'court_id' => $court3->id,
                    'booking_date' => $today->addDays(2)->format('Y-m-d'),
                    'start_time' => '20:00',
                    'end_time' => '21:00',
                    'duration_minutes' => 60,
                    'hourly_rate_cents' => $court3->hourly_rate_cents,
                    'total_price_cents' => $court3->hourly_rate_cents,
                    'status' => BookingStatus::Confirmed,
                    'notes' => null,
                ],
                [
                    'reference' => 'SMP-DEMO-2005',
                    'user_id' => $jordan->id,
                    'court_id' => $north1->id,
                    'booking_date' => $today->addDays(4)->format('Y-m-d'),
                    'start_time' => '16:00',
                    'end_time' => '17:00',
                    'duration_minutes' => 60,
                    'hourly_rate_cents' => $north1->hourly_rate_cents,
                    'total_price_cents' => $north1->hourly_rate_cents,
                    'status' => BookingStatus::Cancelled,
                    'notes' => null,
                    'cancelled_at' => now()->subHours(6),
                    'cancellation_reason' => 'Rescheduled to evening doubles slot.',
                    'cancelled_by' => $jordan->id,
                ],
            ];

            foreach ($seedBookings as $bookingData) {
                Booking::query()->create($bookingData);
            }
        }
    }
}
