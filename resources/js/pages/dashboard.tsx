import { Head, Link, useForm } from '@inertiajs/react';
import {
    CalendarCheck2,
    CalendarPlus,
    Clock,
    MapPin,
    Receipt,
    Trophy,
} from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { BookingStatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDuration, formatPrice } from '@/lib/format';
import type { BookingItem } from '@/types/booking';

type Props = {
    upcomingBookings: BookingItem[];
    pastBookings: BookingItem[];
    stats: {
        upcoming_count: number;
        completed_count: number;
        total_spent_cents: number;
    };
    cancellationRules: {
        allow_customer_cancellation: boolean;
        cancellation_cutoff_hours: number;
    };
};

export default function Dashboard({
    upcomingBookings,
    pastBookings,
    stats,
    cancellationRules,
}: Props) {
    const [cancellingBooking, setCancellingBooking] =
        useState<BookingItem | null>(null);

    const cancelForm = useForm({
        reason: '',
    });

    const handleConfirmCancel = (e: React.FormEvent) => {
        e.preventDefault();
        if (!cancellingBooking) return;

        cancelForm.post(`/bookings/${cancellingBooking.id}/cancel`, {
            preserveScroll: true,
            onSuccess: () => {
                setCancellingBooking(null);
                cancelForm.reset();
            },
        });
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <Head title="My Bookings" />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        My Court Bookings
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Manage your upcoming sessions, view booking references,
                        and track past games.
                    </p>
                </div>
                <Button asChild>
                    <Link href="/courts">
                        <CalendarPlus className="size-4" />
                        Book a Court
                    </Link>
                </Button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Upcoming Sessions
                        </CardTitle>
                        <CalendarCheck2 className="size-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.upcoming_count}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Completed Games
                        </CardTitle>
                        <Trophy className="size-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.completed_count}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Court Spend
                        </CardTitle>
                        <Receipt className="size-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatPrice(stats.total_spent_cents)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Upcoming Bookings */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Upcoming Bookings</h2>
                    <span className="text-xs text-muted-foreground">
                        {cancellationRules.allow_customer_cancellation
                            ? `Cancel up to ${cancellationRules.cancellation_cutoff_hours}h before start`
                            : 'Self-cancellation disabled'}
                    </span>
                </div>

                {upcomingBookings.length === 0 ? (
                    <Card className="py-10 text-center">
                        <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground">
                                You have no upcoming badminton court
                                reservations.
                            </p>
                            <Button variant="outline" asChild>
                                <Link href="/courts">
                                    Browse Available Courts
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {upcomingBookings.map((booking) => (
                            <Card key={booking.id} className="overflow-hidden">
                                <CardHeader className="flex flex-row items-start justify-between gap-3 pb-3">
                                    <div>
                                        <div className="font-mono text-xs text-muted-foreground">
                                            {booking.reference}
                                        </div>
                                        <CardTitle className="mt-0.5 text-lg">
                                            {booking.court.name}
                                        </CardTitle>
                                        <CardDescription className="flex items-center gap-1">
                                            <MapPin className="size-3.5" />
                                            {booking.court.venue.name} ·{' '}
                                            {booking.court.venue.city}
                                        </CardDescription>
                                    </div>
                                    <BookingStatusBadge
                                        status={booking.status}
                                    />
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/40 px-3 py-2 text-sm">
                                        <span className="font-medium">
                                            {booking.booking_date_formatted}
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                                            <Clock className="size-3.5" />
                                            {booking.time_range} (
                                            {formatDuration(
                                                booking.duration_minutes,
                                            )}
                                            )
                                        </span>
                                        <span className="font-semibold text-primary">
                                            {formatPrice(
                                                booking.total_price_cents,
                                            )}
                                        </span>
                                    </div>

                                    {!booking.can_cancel &&
                                        booking.cancellation_blocked_reason && (
                                            <p className="text-xs text-muted-foreground">
                                                {
                                                    booking.cancellation_blocked_reason
                                                }
                                            </p>
                                        )}

                                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                        >
                                            <Link
                                                href={`/bookings/${booking.id}`}
                                            >
                                                View Details
                                            </Link>
                                        </Button>
                                        {booking.can_cancel && (
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() =>
                                                    setCancellingBooking(
                                                        booking,
                                                    )
                                                }
                                            >
                                                Cancel
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Past & Cancelled Bookings */}
            <Card>
                <CardHeader>
                    <CardTitle>Past & Cancelled Bookings</CardTitle>
                    <CardDescription>
                        Your completed sessions and cancelled reservations.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {pastBookings.length === 0 ? (
                        <p className="py-6 text-center text-sm text-muted-foreground">
                            No past bookings yet.
                        </p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Reference</TableHead>
                                    <TableHead>Court & Venue</TableHead>
                                    <TableHead>Date & Time</TableHead>
                                    <TableHead>Total</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Action
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pastBookings.map((booking) => (
                                    <TableRow key={booking.id}>
                                        <TableCell className="font-mono text-xs">
                                            {booking.reference}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">
                                                {booking.court.name}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {booking.court.venue.name}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                {booking.booking_date_formatted}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {booking.time_range}
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {formatPrice(
                                                booking.total_price_cents,
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <BookingStatusBadge
                                                status={booking.status}
                                            />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/bookings/${booking.id}`}
                                                    >
                                                        Receipt
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/courts/${booking.court.id}`}
                                                    >
                                                        Rebook
                                                    </Link>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Cancel Modal */}
            <Dialog
                open={cancellingBooking !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setCancellingBooking(null);
                        cancelForm.reset();
                    }
                }}
            >
                <DialogContent>
                    {cancellingBooking && (
                        <form onSubmit={handleConfirmCancel}>
                            <DialogHeader>
                                <DialogTitle>
                                    Cancel booking {cancellingBooking.reference}
                                    ?
                                </DialogTitle>
                                <DialogDescription>
                                    {cancellingBooking.court.name} on{' '}
                                    {cancellingBooking.booking_date_formatted} (
                                    {cancellingBooking.time_range}).
                                </DialogDescription>
                            </DialogHeader>
                            <div className="my-4 space-y-2">
                                <Label htmlFor="dashboard-cancel-reason">
                                    Cancellation reason (optional)
                                </Label>
                                <Textarea
                                    id="dashboard-cancel-reason"
                                    placeholder="Optional reason..."
                                    value={cancelForm.data.reason}
                                    onChange={(e) =>
                                        cancelForm.setData(
                                            'reason',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={cancelForm.errors.reason}
                                />
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setCancellingBooking(null)}
                                >
                                    Keep Booking
                                </Button>
                                <Button
                                    type="submit"
                                    variant="destructive"
                                    disabled={cancelForm.processing}
                                >
                                    {cancelForm.processing && <Spinner />}
                                    Confirm Cancellation
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
