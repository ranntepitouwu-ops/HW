import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    Info,
    MapPin,
    Phone,
    ShieldCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { FacilityIcon } from '@/components/facility-icon';
import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { formatDuration, formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import { login, register } from '@/routes';
import type { Auth } from '@/types';
import type {
    BookingSettingsConfig,
    CourtAvailability,
    CourtDetail,
    TimeSlot,
} from '@/types/booking';

type Props = {
    court: CourtDetail;
    selectedDate: string;
    preselectedTime: string;
    minDate: string;
    maxDate: string;
    availability: CourtAvailability;
    bookingSettings: BookingSettingsConfig;
};

export default function CourtShow({
    court,
    selectedDate,
    preselectedTime,
    minDate,
    maxDate,
    availability,
    bookingSettings,
}: Props) {
    const { auth } = usePage<{ auth: { user: Auth['user'] | null } }>().props;
    const user = auth.user;

    const initialPhoto =
        court.photos.find((p) => p.is_primary)?.url ??
        court.photos[0]?.url ??
        '/images/courts/court-bwf-pro.svg';

    const [activePhoto, setActivePhoto] = useState(initialPhoto);
    const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(() => {
        if (!preselectedTime) return null;
        return (
            availability.slots.find(
                (s) => s.start_time === preselectedTime && s.is_available,
            ) ?? null
        );
    });

    const form = useForm({
        court_id: court.id,
        booking_date: selectedDate,
        start_time: selectedSlot?.start_time ?? '',
        slots_count: 1,
        notes: '',
    });

    useEffect(() => {
        form.setData('booking_date', selectedDate);
        const matchingSlot =
            availability.slots.find(
                (s) =>
                    s.start_time ===
                        (selectedSlot?.start_time || preselectedTime) &&
                    s.is_available,
            ) ?? null;
        setSelectedSlot(matchingSlot);
        form.setData('start_time', matchingSlot?.start_time ?? '');
        form.setData('slots_count', 1);
    }, [selectedDate, availability.slots]);

    const handleDateChange = (nextDate: string) => {
        router.get(
            `/courts/${court.id}`,
            { date: nextDate },
            { preserveScroll: true },
        );
    };

    const handleSelectSlot = (slot: TimeSlot) => {
        if (!slot.is_available) return;
        setSelectedSlot(slot);
        form.setData((prev) => ({
            ...prev,
            start_time: slot.start_time,
            slots_count: 1,
        }));
    };

    const selectedIndex = selectedSlot
        ? availability.slots.findIndex(
              (s) => s.start_time === selectedSlot.start_time,
          )
        : -1;
    const nextConsecutiveSlot =
        selectedIndex >= 0 ? availability.slots[selectedIndex + 1] : undefined;
    const canBookTwoSlots = Boolean(nextConsecutiveSlot?.is_available);

    const activeEndTime =
        form.data.slots_count === 2 && nextConsecutiveSlot
            ? nextConsecutiveSlot.end_time
            : (selectedSlot?.end_time ?? '');

    const totalDurationMinutes =
        bookingSettings.slot_duration_minutes * form.data.slots_count;
    const totalPriceCents = selectedSlot
        ? selectedSlot.price_cents * form.data.slots_count
        : 0;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/bookings', {
            preserveScroll: true,
        });
    };

    const rulesList = (court.rules ?? '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    return (
        <>
            <Head title={`${court.name} - ${court.venue.name}`} />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-6">
                    <Link
                        href={`/courts?date=${selectedDate}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Back to all courts
                    </Link>
                </div>

                <div className="grid gap-8 lg:grid-cols-12">
                    {/* Left Column: Gallery, Details, Slots */}
                    <div className="space-y-8 lg:col-span-8">
                        {/* Gallery */}
                        <div className="space-y-3">
                            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border bg-muted">
                                <img
                                    src={activePhoto}
                                    alt={court.name}
                                    className="size-full object-cover"
                                />
                                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                                    <Badge className="bg-background/90 text-foreground backdrop-blur-sm">
                                        {court.surface_type}
                                    </Badge>
                                    <Badge
                                        variant="secondary"
                                        className="bg-background/90 text-foreground backdrop-blur-sm"
                                    >
                                        {court.is_indoor
                                            ? 'Indoor Hall'
                                            : 'Outdoor'}
                                    </Badge>
                                </div>
                            </div>

                            {court.photos.length > 1 && (
                                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                                    {court.photos.map((photo, idx) => (
                                        <button
                                            key={photo.id ?? idx}
                                            type="button"
                                            onClick={() =>
                                                setActivePhoto(photo.url)
                                            }
                                            className={cn(
                                                'relative aspect-[16/10] overflow-hidden rounded-xl border-2 transition-all',
                                                activePhoto === photo.url
                                                    ? 'border-primary ring-2 ring-primary/20'
                                                    : 'border-transparent opacity-75 hover:opacity-100',
                                            )}
                                        >
                                            <img
                                                src={photo.url}
                                                alt={
                                                    photo.caption ?? court.name
                                                }
                                                className="size-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Title & Venue */}
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <h1 className="text-3xl font-bold tracking-tight">
                                        {court.name}
                                    </h1>
                                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                                        <MapPin className="size-4 text-primary" />
                                        {court.venue.name} ·{' '}
                                        {court.venue.address},{' '}
                                        {court.venue.city}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-primary">
                                        {formatPrice(
                                            court.hourly_rate_cents,
                                            bookingSettings.currency,
                                        )}
                                        <span className="text-sm font-normal text-muted-foreground">
                                            /hour
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {court.description && (
                                <p className="pt-2 text-sm leading-relaxed text-muted-foreground">
                                    {court.description}
                                </p>
                            )}
                        </div>

                        <Separator />

                        {/* Slot Picker */}
                        <div className="space-y-4">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div>
                                    <h2 className="text-xl font-semibold">
                                        Select Date & Time Slot
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        Choose an available{' '}
                                        {formatDuration(
                                            bookingSettings.slot_duration_minutes,
                                        )}{' '}
                                        slot below.
                                    </p>
                                </div>
                                <div className="w-full sm:w-52">
                                    <Label
                                        htmlFor="booking-date"
                                        className="sr-only"
                                    >
                                        Booking date
                                    </Label>
                                    <Input
                                        id="booking-date"
                                        type="date"
                                        min={minDate}
                                        max={maxDate}
                                        value={selectedDate}
                                        onChange={(e) =>
                                            handleDateChange(e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            {!availability.is_open ? (
                                <Alert>
                                    <AlertCircle className="size-4" />
                                    <AlertTitle>No slots available</AlertTitle>
                                    <AlertDescription>
                                        {availability.closed_reason}
                                    </AlertDescription>
                                </Alert>
                            ) : (
                                <>
                                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                                        {availability.slots.map((slot) => {
                                            const isSelected =
                                                selectedSlot?.start_time ===
                                                    slot.start_time ||
                                                (form.data.slots_count === 2 &&
                                                    nextConsecutiveSlot?.start_time ===
                                                        slot.start_time);

                                            return (
                                                <button
                                                    key={slot.start_time}
                                                    type="button"
                                                    disabled={
                                                        !slot.is_available
                                                    }
                                                    onClick={() =>
                                                        handleSelectSlot(slot)
                                                    }
                                                    className={cn(
                                                        'flex flex-col items-start rounded-xl border p-3 text-left transition-all',
                                                        slot.is_available
                                                            ? isSelected
                                                                ? 'border-primary bg-primary/10 ring-2 ring-primary/25'
                                                                : 'bg-card hover:border-primary/50 hover:bg-accent/50'
                                                            : 'cursor-not-allowed border-dashed bg-muted/50 opacity-55',
                                                    )}
                                                >
                                                    <span className="text-sm font-semibold">
                                                        {slot.start_time}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {slot.label}
                                                    </span>
                                                    <span className="mt-1.5 text-xs font-medium">
                                                        {slot.is_available ? (
                                                            <span className="text-primary">
                                                                {formatPrice(
                                                                    slot.price_cents,
                                                                    bookingSettings.currency,
                                                                )}
                                                            </span>
                                                        ) : slot.reason ===
                                                          'booked' ? (
                                                            <span className="text-destructive">
                                                                Booked
                                                            </span>
                                                        ) : (
                                                            <span>
                                                                Unavailable
                                                            </span>
                                                        )}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1.5">
                                            <span className="size-2.5 rounded-full bg-primary" />
                                            Selected
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <span className="size-2.5 rounded-full border bg-card" />
                                            Available
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <span className="size-2.5 rounded-full bg-muted-foreground/40" />
                                            Booked / Unavailable
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>

                        <Separator />

                        {/* Facilities */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-semibold">
                                Court Facilities & Amenities
                            </h2>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {court.facilities.map((facility) => (
                                    <div
                                        key={facility.id}
                                        className="flex items-start gap-3 rounded-xl border bg-card p-3.5"
                                    >
                                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                            <FacilityIcon
                                                icon={facility.icon}
                                                className="size-4"
                                            />
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium">
                                                {facility.name}
                                            </div>
                                            {facility.description && (
                                                <p className="text-xs text-muted-foreground">
                                                    {facility.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Rules & Opening Hours */}
                        <div className="grid gap-6 md:grid-cols-2">
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">
                                        Court Rules
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2 text-sm text-muted-foreground">
                                    {rulesList.length > 0 ? (
                                        <ul className="space-y-2">
                                            {rulesList.map((rule, idx) => (
                                                <li
                                                    key={idx}
                                                    className="flex items-start gap-2"
                                                >
                                                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                                                    <span>{rule}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p>
                                            Standard indoor badminton attire
                                            required.
                                        </p>
                                    )}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">
                                        Venue Opening Hours
                                    </CardTitle>
                                    {court.venue.phone && (
                                        <CardDescription className="flex items-center gap-1.5">
                                            <Phone className="size-3.5" />
                                            {court.venue.phone}
                                        </CardDescription>
                                    )}
                                </CardHeader>
                                <CardContent className="space-y-1.5 text-sm">
                                    {court.venue.opening_hours.map((hour) => (
                                        <div
                                            key={hour.day_of_week}
                                            className="flex justify-between"
                                        >
                                            <span className="text-muted-foreground">
                                                {hour.day_name}
                                            </span>
                                            <span className="font-medium">
                                                {hour.is_closed
                                                    ? 'Closed'
                                                    : `${hour.open_time} - ${hour.close_time}`}
                                            </span>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Right Column: Booking Summary & Confirmation */}
                    <div className="lg:col-span-4">
                        <Card className="sticky top-24 border-primary/20 shadow-md">
                            <CardHeader>
                                <CardTitle>Booking Summary</CardTitle>
                                <CardDescription>
                                    Review your session details before
                                    confirming.
                                </CardDescription>
                            </CardHeader>

                            <CardContent>
                                <form
                                    onSubmit={handleSubmit}
                                    className="space-y-5"
                                >
                                    <div className="space-y-2.5 rounded-xl border bg-muted/30 p-4 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Court
                                            </span>
                                            <span className="font-medium">
                                                {court.name}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Venue
                                            </span>
                                            <span className="font-medium">
                                                {court.venue.name}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Date
                                            </span>
                                            <span className="inline-flex items-center gap-1 font-medium">
                                                <Calendar className="size-3.5 text-primary" />
                                                {selectedDate}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Time
                                            </span>
                                            <span className="inline-flex items-center gap-1 font-medium">
                                                <Clock className="size-3.5 text-primary" />
                                                {selectedSlot
                                                    ? `${selectedSlot.start_time} - ${activeEndTime}`
                                                    : 'Select a slot'}
                                            </span>
                                        </div>
                                    </div>

                                    {selectedSlot && canBookTwoSlots && (
                                        <div className="space-y-2">
                                            <Label>Duration</Label>
                                            <div className="grid grid-cols-2 gap-2">
                                                <Button
                                                    type="button"
                                                    variant={
                                                        form.data
                                                            .slots_count === 1
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    onClick={() =>
                                                        form.setData(
                                                            'slots_count',
                                                            1,
                                                        )
                                                    }
                                                >
                                                    {formatDuration(
                                                        bookingSettings.slot_duration_minutes,
                                                    )}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant={
                                                        form.data
                                                            .slots_count === 2
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    onClick={() =>
                                                        form.setData(
                                                            'slots_count',
                                                            2,
                                                        )
                                                    }
                                                >
                                                    {formatDuration(
                                                        bookingSettings.slot_duration_minutes *
                                                            2,
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <Label htmlFor="booking-notes">
                                            Player Notes (optional)
                                        </Label>
                                        <Textarea
                                            id="booking-notes"
                                            placeholder="e.g. Doubles match, need 2 rental rackets..."
                                            value={form.data.notes}
                                            onChange={(e) =>
                                                form.setData(
                                                    'notes',
                                                    e.target.value,
                                                )
                                            }
                                            maxLength={500}
                                        />
                                        <InputError
                                            message={form.errors.notes}
                                        />
                                    </div>

                                    <InputError
                                        message={form.errors.court_id}
                                    />
                                    <InputError
                                        message={form.errors.booking_date}
                                    />
                                    <InputError
                                        message={form.errors.start_time}
                                    />

                                    <Separator />

                                    <div className="space-y-1.5 text-sm">
                                        <div className="flex justify-between text-muted-foreground">
                                            <span>
                                                Rate (
                                                {selectedSlot
                                                    ? formatDuration(
                                                          totalDurationMinutes,
                                                      )
                                                    : '1 hr'}
                                                )
                                            </span>
                                            <span>
                                                {formatPrice(
                                                    court.hourly_rate_cents,
                                                    bookingSettings.currency,
                                                )}
                                                /hr
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-base font-bold">
                                            <span>Total</span>
                                            <span className="text-primary">
                                                {selectedSlot
                                                    ? formatPrice(
                                                          totalPriceCents,
                                                          bookingSettings.currency,
                                                      )
                                                    : '--'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                                        <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                                        <span>
                                            {bookingSettings.allow_customer_cancellation
                                                ? `Free cancellation up to ${bookingSettings.cancellation_cutoff_hours} hours before start time.`
                                                : 'Bookings are final and cannot be cancelled online.'}
                                        </span>
                                    </div>

                                    {user ? (
                                        <Button
                                            type="submit"
                                            size="lg"
                                            className="w-full"
                                            disabled={
                                                !selectedSlot || form.processing
                                            }
                                        >
                                            {form.processing && <Spinner />}
                                            <ShieldCheck className="size-4" />
                                            {bookingSettings.auto_confirm_bookings
                                                ? 'Confirm Booking'
                                                : 'Request Booking'}
                                        </Button>
                                    ) : (
                                        <div className="space-y-2">
                                            <Button
                                                asChild
                                                size="lg"
                                                className="w-full"
                                            >
                                                <Link href={login()}>
                                                    Log in to confirm booking
                                                </Link>
                                            </Button>
                                            <p className="text-center text-xs text-muted-foreground">
                                                New player?{' '}
                                                <Link
                                                    href={register()}
                                                    className="font-medium text-primary underline-offset-4 hover:underline"
                                                >
                                                    Create an account
                                                </Link>
                                            </p>
                                        </div>
                                    )}
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}
