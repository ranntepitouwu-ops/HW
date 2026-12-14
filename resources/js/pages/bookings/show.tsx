import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    Copy,
    MapPin,
    Phone,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import { BookingStatusBadge } from '@/components/status-badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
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
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { formatDuration, formatPrice } from '@/lib/format';
import { dashboard } from '@/routes';
import type { BookingItem } from '@/types/booking';

type Props = {
    booking: BookingItem;
    cancellationRules: {
        allow_customer_cancellation: boolean;
        cancellation_cutoff_hours: number;
    };
};

export default function BookingShow({ booking, cancellationRules }: Props) {
    const [cancelOpen, setCancelOpen] = useState(false);

    const cancelForm = useForm({
        reason: '',
    });

    const handleCopyReference = async () => {
        try {
            await navigator.clipboard.writeText(booking.reference);
            toast.success('Booking reference copied');
        } catch {
            toast.error('Could not copy reference');
        }
    };

    const handleCancel = (e: React.FormEvent) => {
        e.preventDefault();
        cancelForm.post(`/bookings/${booking.id}/cancel`, {
            onSuccess: () => {
                setCancelOpen(false);
                cancelForm.reset();
            },
        });
    };

    return (
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 md:p-6">
            <Head title={`Booking ${booking.reference}`} />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    href={dashboard()}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    Back to My Bookings
                </Link>
                <BookingStatusBadge status={booking.status} />
            </div>

            <Card className="overflow-hidden border-primary/20">
                <CardHeader className="bg-muted/30 pb-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3">
                            {booking.status === 'cancelled' ? (
                                <XCircle className="mt-0.5 size-7 shrink-0 text-destructive" />
                            ) : (
                                <CheckCircle2 className="mt-0.5 size-7 shrink-0 text-emerald-600" />
                            )}
                            <div>
                                <CardTitle className="text-2xl">
                                    {booking.status === 'cancelled'
                                        ? 'Booking Cancelled'
                                        : booking.status === 'pending'
                                          ? 'Booking Requested'
                                          : 'Booking Confirmed'}
                                </CardTitle>
                                <CardDescription>
                                    {booking.status === 'cancelled'
                                        ? 'This court reservation has been released.'
                                        : 'Present your reference number at the club reception desk.'}
                                </CardDescription>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl border bg-background px-4 py-2.5 shadow-xs">
                            <div>
                                <div className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                                    Reference
                                </div>
                                <div className="font-mono text-base font-bold">
                                    {booking.reference}
                                </div>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={handleCopyReference}
                                aria-label="Copy booking reference"
                            >
                                <Copy className="size-4" />
                            </Button>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="grid gap-6 p-6 md:grid-cols-12">
                    <div className="space-y-4 md:col-span-5">
                        <div className="aspect-[16/10] overflow-hidden rounded-xl border bg-muted">
                            <img
                                src={booking.court.primary_photo}
                                alt={booking.court.name}
                                className="size-full object-cover"
                            />
                        </div>
                        <div>
                            <h3 className="font-semibold">
                                {booking.court.name}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                {booking.court.surface_type}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4 md:col-span-7">
                        <div className="grid gap-3 rounded-xl border p-4 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <Calendar className="size-4 text-primary" />
                                    Date
                                </span>
                                <span className="font-medium">
                                    {booking.booking_date_formatted}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <Clock className="size-4 text-primary" />
                                    Time
                                </span>
                                <span className="font-medium">
                                    {booking.time_range} (
                                    {formatDuration(booking.duration_minutes)})
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    <MapPin className="size-4 text-primary" />
                                    Venue
                                </span>
                                <span className="text-right font-medium">
                                    {booking.court.venue.name}
                                </span>
                            </div>
                            <div className="flex items-start justify-between gap-4">
                                <span className="text-muted-foreground">
                                    Address
                                </span>
                                <span className="text-right text-muted-foreground">
                                    {booking.court.venue.address},{' '}
                                    {booking.court.venue.city}
                                </span>
                            </div>
                            {booking.court.venue.phone && (
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-2 text-muted-foreground">
                                        <Phone className="size-4 text-primary" />
                                        Club Phone
                                    </span>
                                    <span>{booking.court.venue.phone}</span>
                                </div>
                            )}
                            <Separator />
                            <div className="flex items-center justify-between text-base font-bold">
                                <span>Total Price</span>
                                <span className="text-primary">
                                    {formatPrice(booking.total_price_cents)}
                                </span>
                            </div>
                        </div>

                        {booking.notes && (
                            <div className="rounded-lg bg-muted/40 p-3 text-sm">
                                <span className="font-medium">
                                    Player notes:{' '}
                                </span>
                                <span className="text-muted-foreground">
                                    {booking.notes}
                                </span>
                            </div>
                        )}

                        {booking.cancellation_reason && (
                            <Alert variant="destructive">
                                <AlertDescription>
                                    Cancellation reason:{' '}
                                    {booking.cancellation_reason}
                                </AlertDescription>
                            </Alert>
                        )}

                        {!booking.can_cancel &&
                            booking.status !== 'cancelled' &&
                            booking.cancellation_blocked_reason && (
                                <Alert>
                                    <AlertDescription>
                                        {booking.cancellation_blocked_reason}
                                    </AlertDescription>
                                </Alert>
                            )}
                    </div>
                </CardContent>

                <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/20 px-6 py-4">
                    <div className="text-xs text-muted-foreground">
                        {cancellationRules.allow_customer_cancellation
                            ? `Cancellation deadline: ${booking.cancellation_deadline_formatted} (${cancellationRules.cancellation_cutoff_hours}h before start)`
                            : 'Self-service cancellation is disabled.'}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" asChild>
                            <Link href={`/courts/${booking.court.id}`}>
                                Book Another Slot
                            </Link>
                        </Button>

                        {booking.can_cancel && (
                            <Dialog
                                open={cancelOpen}
                                onOpenChange={setCancelOpen}
                            >
                                <DialogTrigger asChild>
                                    <Button variant="destructive">
                                        Cancel Booking
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <form onSubmit={handleCancel}>
                                        <DialogHeader>
                                            <DialogTitle>
                                                Cancel booking{' '}
                                                {booking.reference}?
                                            </DialogTitle>
                                            <DialogDescription>
                                                This will release{' '}
                                                {booking.court.name} on{' '}
                                                {booking.booking_date_formatted}{' '}
                                                ({booking.time_range}) for other
                                                players.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="my-4 space-y-2">
                                            <Label htmlFor="cancel-reason">
                                                Reason (optional)
                                            </Label>
                                            <Textarea
                                                id="cancel-reason"
                                                placeholder="Let us know why you're cancelling..."
                                                value={cancelForm.data.reason}
                                                onChange={(e) =>
                                                    cancelForm.setData(
                                                        'reason',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={
                                                    cancelForm.errors.reason
                                                }
                                            />
                                        </div>
                                        <DialogFooter>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    setCancelOpen(false)
                                                }
                                            >
                                                Keep Booking
                                            </Button>
                                            <Button
                                                type="submit"
                                                variant="destructive"
                                                disabled={cancelForm.processing}
                                            >
                                                {cancelForm.processing && (
                                                    <Spinner />
                                                )}
                                                Confirm Cancellation
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
