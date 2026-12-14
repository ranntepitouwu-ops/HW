import { Head, router, useForm } from '@inertiajs/react';
import { Check, Search, X } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { BookingStatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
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
import { formatPrice } from '@/lib/format';
import type { BookingItem } from '@/types/booking';

type Props = {
    bookings: BookingItem[];
    venues: Array<{ id: number; name: string }>;
    filters: {
        search: string;
        status: string;
        venue_id: string;
        date: string;
    };
};

export default function AdminBookingsIndex({
    bookings,
    venues,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status);
    const [venueId, setVenueId] = useState(filters.venue_id);
    const [date, setDate] = useState(filters.date);
    const [cancellingBooking, setCancellingBooking] =
        useState<BookingItem | null>(null);

    const cancelForm = useForm({ reason: '' });

    const applyFilters = (overrides: Partial<typeof filters> = {}) => {
        const next = {
            search,
            status,
            venue_id: venueId,
            date,
            ...overrides,
        };

        const query: Record<string, string> = {};
        if (next.search.trim()) query.search = next.search.trim();
        if (next.status && next.status !== 'all') query.status = next.status;
        if (next.venue_id && next.venue_id !== 'all')
            query.venue_id = next.venue_id;
        if (next.date) query.date = next.date;

        router.get('/admin/bookings', query, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleConfirmBooking = (booking: BookingItem) => {
        router.post(
            `/admin/bookings/${booking.id}/confirm`,
            {},
            { preserveScroll: true },
        );
    };

    const handleCancelSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!cancellingBooking) return;

        cancelForm.post(`/admin/bookings/${cancellingBooking.id}/cancel`, {
            preserveScroll: true,
            onSuccess: () => {
                setCancellingBooking(null);
                cancelForm.reset();
            },
        });
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <Head title="Manage Bookings" />

            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    Bookings Management
                </h1>
                <p className="text-sm text-muted-foreground">
                    Filter reservations, approve pending requests, or cancel
                    bookings.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters();
                        }}
                        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
                    >
                        <div className="relative lg:col-span-2">
                            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                            <Input
                                placeholder="Reference, customer, or court..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>

                        <Select
                            value={status}
                            onValueChange={(value) => {
                                setStatus(value);
                                applyFilters({ status: value });
                            }}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All statuses
                                </SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">
                                    Confirmed
                                </SelectItem>
                                <SelectItem value="completed">
                                    Completed
                                </SelectItem>
                                <SelectItem value="cancelled">
                                    Cancelled
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <Select
                            value={venueId}
                            onValueChange={(value) => {
                                setVenueId(value);
                                applyFilters({ venue_id: value });
                            }}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="All venues" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All venues</SelectItem>
                                {venues.map((v) => (
                                    <SelectItem key={v.id} value={String(v.id)}>
                                        {v.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <div className="flex gap-2">
                            <Input
                                type="date"
                                value={date}
                                onChange={(e) => {
                                    setDate(e.target.value);
                                    applyFilters({ date: e.target.value });
                                }}
                            />
                            <Button type="submit" variant="secondary">
                                Filter
                            </Button>
                        </div>
                    </form>
                </CardHeader>

                <CardContent>
                    {bookings.length === 0 ? (
                        <div className="py-10 text-center text-sm text-muted-foreground">
                            No bookings match the current filters.
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Reference</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Court & Venue</TableHead>
                                    <TableHead>Date & Time</TableHead>
                                    <TableHead>Total</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {bookings.map((booking) => (
                                    <TableRow key={booking.id}>
                                        <TableCell className="font-mono text-xs font-medium">
                                            {booking.reference}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">
                                                {booking.user.name}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {booking.user.email}
                                                {booking.user.phone
                                                    ? ` · ${booking.user.phone}`
                                                    : ''}
                                            </div>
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
                                                {booking.status ===
                                                    'pending' && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            handleConfirmBooking(
                                                                booking,
                                                            )
                                                        }
                                                    >
                                                        <Check className="size-3.5" />
                                                        Confirm
                                                    </Button>
                                                )}
                                                {booking.can_cancel && (
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() =>
                                                            setCancellingBooking(
                                                                booking,
                                                            )
                                                        }
                                                    >
                                                        <X className="size-3.5" />
                                                        Cancel
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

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
                        <form onSubmit={handleCancelSubmit}>
                            <DialogHeader>
                                <DialogTitle>
                                    Cancel {cancellingBooking.reference}?
                                </DialogTitle>
                                <DialogDescription>
                                    Cancelling {cancellingBooking.user.name}
                                    &apos;s reservation on{' '}
                                    {cancellingBooking.court.name}.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="my-4 space-y-2">
                                <Label htmlFor="admin-cancel-reason">
                                    Reason (optional)
                                </Label>
                                <Textarea
                                    id="admin-cancel-reason"
                                    placeholder="e.g. Court maintenance or customer request..."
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
                                    Keep
                                </Button>
                                <Button
                                    type="submit"
                                    variant="destructive"
                                    disabled={cancelForm.processing}
                                >
                                    {cancelForm.processing && <Spinner />}
                                    Cancel Booking
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
