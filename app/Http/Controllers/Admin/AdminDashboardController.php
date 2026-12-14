<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Enums\CourtStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingSetting;
use App\Models\Court;
use App\Models\User;
use App\Models\Venue;
use App\Services\BookingService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function __construct(private readonly BookingService $bookingService) {}

    public function index(Request $request): Response
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $settings = BookingSetting::current();
        $today = CarbonImmutable::today();
        $startOfMonth = $today->startOfMonth();

        $paidStatuses = [BookingStatus::Confirmed->value, BookingStatus::Completed->value];

        $totalRevenueCents = (int) Booking::query()
            ->whereIn('status', $paidStatuses)
            ->sum('total_price_cents');

        $monthRevenueCents = (int) Booking::query()
            ->whereIn('status', $paidStatuses)
            ->whereDate('booking_date', '>=', $startOfMonth->format('Y-m-d'))
            ->sum('total_price_cents');

        $totalBookings = Booking::query()->count();
        $upcomingConfirmed = Booking::query()
            ->where('status', BookingStatus::Confirmed)
            ->whereDate('booking_date', '>=', $today->format('Y-m-d'))
            ->count();
        $pendingCount = Booking::query()->where('status', BookingStatus::Pending)->count();
        $cancelledCount = Booking::query()->where('status', BookingStatus::Cancelled)->count();

        $activeCourts = Court::query()->where('status', CourtStatus::Active)->count();
        $totalCourts = Court::query()->count();
        $activeVenues = Venue::query()->where('is_active', true)->count();
        $customersCount = User::query()->where('role', UserRole::Customer)->count();

        // 7-day revenue & booking activity trend (from today-3 to today+3)
        $dailyTrend = collect(range(-3, 3))->map(function (int $offset) use ($today, $paidStatuses): array {
            $day = $today->addDays($offset);
            $dayBookings = Booking::query()
                ->whereDate('booking_date', $day->format('Y-m-d'))
                ->get(['status', 'total_price_cents']);

            return [
                'date' => $day->format('Y-m-d'),
                'label' => $day->isToday() ? 'Today' : $day->format('D j'),
                'bookings_count' => $dayBookings->where('status', '!=', BookingStatus::Cancelled)->count(),
                'revenue_cents' => (int) $dayBookings
                    ->filter(fn (Booking $b): bool => in_array($b->status->value, $paidStatuses, true))
                    ->sum('total_price_cents'),
            ];
        })->values()->all();

        // Revenue by venue
        $venueBreakdown = Venue::query()
            ->withCount('courts')
            ->get()
            ->map(function (Venue $venue) use ($paidStatuses): array {
                $venueRevenue = (int) $venue->bookings()
                    ->whereIn('bookings.status', $paidStatuses)
                    ->sum('bookings.total_price_cents');
                $venueBookingsCount = $venue->bookings()
                    ->where('bookings.status', '!=', BookingStatus::Cancelled->value)
                    ->count();

                return [
                    'id' => $venue->id,
                    'name' => $venue->name,
                    'city' => $venue->city,
                    'courts_count' => $venue->courts_count,
                    'bookings_count' => $venueBookingsCount,
                    'revenue_cents' => $venueRevenue,
                ];
            })
            ->values()
            ->all();

        $recentBookings = Booking::query()
            ->with(['court.venue', 'court.photos', 'user'])
            ->latest()
            ->limit(8)
            ->get()
            ->map(fn (Booking $b): array => $this->bookingService->present($b, $admin, $settings))
            ->values()
            ->all();

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'total_revenue_cents' => $totalRevenueCents,
                'month_revenue_cents' => $monthRevenueCents,
                'total_bookings' => $totalBookings,
                'upcoming_confirmed' => $upcomingConfirmed,
                'pending_count' => $pendingCount,
                'cancelled_count' => $cancelledCount,
                'active_courts' => $activeCourts,
                'total_courts' => $totalCourts,
                'active_venues' => $activeVenues,
                'customers_count' => $customersCount,
            ],
            'dailyTrend' => $dailyTrend,
            'venueBreakdown' => $venueBreakdown,
            'recentBookings' => $recentBookings,
        ]);
    }
}
