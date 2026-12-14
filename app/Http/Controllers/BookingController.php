<?php

namespace App\Http\Controllers;

use App\Enums\BookingStatus;
use App\Http\Requests\CancelBookingRequest;
use App\Http\Requests\StoreBookingRequest;
use App\Models\Booking;
use App\Models\BookingSetting;
use App\Models\Court;
use App\Services\BookingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function __construct(private readonly BookingService $bookingService) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $settings = BookingSetting::current();

        $bookings = Booking::query()
            ->with(['court.venue', 'court.photos', 'user'])
            ->where('user_id', $user->id)
            ->orderByDesc('booking_date')
            ->orderByDesc('start_time')
            ->get()
            ->map(fn (Booking $booking): array => $this->bookingService->present($booking, $user, $settings));

        $upcoming = $bookings->filter(fn (array $b): bool => $b['is_upcoming'])->values()->all();
        $past = $bookings->filter(fn (array $b): bool => ! $b['is_upcoming'])->values()->all();

        return Inertia::render('dashboard', [
            'upcomingBookings' => $upcoming,
            'pastBookings' => $past,
            'stats' => [
                'upcoming_count' => count($upcoming),
                'completed_count' => $bookings->where('status', BookingStatus::Completed->value)->count(),
                'total_spent_cents' => (int) $bookings
                    ->whereIn('status', [BookingStatus::Confirmed->value, BookingStatus::Completed->value])
                    ->sum('total_price_cents'),
            ],
            'cancellationRules' => [
                'allow_customer_cancellation' => $settings->allow_customer_cancellation,
                'cancellation_cutoff_hours' => $settings->cancellation_cutoff_hours,
            ],
        ]);
    }

    public function store(StoreBookingRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        Gate::authorize('create', Booking::class);

        $validated = $request->validated();
        $court = Court::query()->findOrFail((int) $validated['court_id']);

        $booking = $this->bookingService->create(
            user: $user,
            court: $court,
            dateString: $validated['booking_date'],
            startTime: $validated['start_time'],
            slotsCount: (int) $validated['slots_count'],
            notes: $validated['notes'] ?? null,
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Booking {$booking->reference} confirmed!",
        ]);

        return to_route('bookings.show', $booking);
    }

    public function show(Request $request, Booking $booking): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        Gate::authorize('view', $booking);

        $settings = BookingSetting::current();

        return Inertia::render('bookings/show', [
            'booking' => $this->bookingService->present($booking, $user, $settings),
            'cancellationRules' => [
                'allow_customer_cancellation' => $settings->allow_customer_cancellation,
                'cancellation_cutoff_hours' => $settings->cancellation_cutoff_hours,
            ],
        ]);
    }

    public function cancel(CancelBookingRequest $request, Booking $booking): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        Gate::authorize('cancel', $booking);

        $this->bookingService->cancel(
            booking: $booking,
            actor: $user,
            reason: $request->validated('reason'),
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Booking {$booking->reference} has been cancelled.",
        ]);

        return back();
    }
}
