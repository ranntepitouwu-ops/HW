<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CustomerUpdateRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminCustomerController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $role = trim($request->string('role')->toString());

        $query = User::query()
            ->withCount('bookings')
            ->withSum(
                ['bookings as total_spent_cents' => fn ($q) => $q->whereIn('status', [
                    BookingStatus::Confirmed->value,
                    BookingStatus::Completed->value,
                ])],
                'total_price_cents',
            )
            ->orderByDesc('created_at');

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if ($role !== '' && $role !== 'all') {
            $query->where('role', $role);
        }

        $customers = $query->get()
            ->map(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role->value,
                'role_label' => $user->role->label(),
                'is_active' => $user->is_active,
                'bookings_count' => $user->bookings_count,
                'total_spent_cents' => (int) ($user->getAttribute('total_spent_cents') ?? 0),
                'created_at' => $user->created_at?->format('M j, Y'),
            ])
            ->values()
            ->all();

        return Inertia::render('admin/customers/index', [
            'customers' => $customers,
            'filters' => [
                'search' => $search,
                'role' => $role !== '' ? $role : 'all',
            ],
        ]);
    }

    public function update(CustomerUpdateRequest $request, User $user): RedirectResponse
    {
        $validated = $request->validated();
        $actor = $request->user();

        if ($actor && $actor->id === $user->id) {
            if (! $validated['is_active'] || $validated['role'] !== UserRole::Admin->value) {
                Inertia::flash('toast', [
                    'type' => 'error',
                    'message' => 'You cannot deactivate or demote your own administrator account.',
                ]);

                return back();
            }
        }

        $user->update([
            'name' => $validated['name'],
            'phone' => $validated['phone'] ?? null,
            'role' => $validated['role'],
            'is_active' => $validated['is_active'],
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Account for {$user->name} updated.",
        ]);

        return back();
    }
}
