import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    CheckCircle2,
    Clock,
    MapPin,
    Search,
    ShieldCheck,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import { CourtCard } from '@/components/court-card';
import { FacilityIcon } from '@/components/facility-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatPrice } from '@/lib/format';
import type { CourtCardItem, FacilitySummary } from '@/types/booking';

type VenueHighlight = {
    id: number;
    name: string;
    slug: string;
    city: string;
    address: string;
    image_url: string;
    active_courts_count: number;
};

type Props = {
    featuredCourts: CourtCardItem[];
    venues: VenueHighlight[];
    locations: string[];
    facilities: FacilitySummary[];
    timeOptions: Array<{ value: string; label: string }>;
    defaultDate: string;
    maxDate: string;
    stats: {
        venues_count: number;
        courts_count: number;
        min_price_cents: number;
    };
};

export default function Welcome({
    featuredCourts,
    venues,
    locations,
    facilities,
    timeOptions,
    defaultDate,
    maxDate,
    stats,
}: Props) {
    const [date, setDate] = useState(defaultDate);
    const [time, setTime] = useState('any');
    const [location, setLocation] = useState('all');

    const handleQuickSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params: Record<string, string> = { date };
        if (time !== 'any') {
            params.time = time;
        }
        if (location !== 'all') {
            params.location = location;
        }
        router.get('/courts', params);
    };

    return (
        <>
            <Head title="Book Badminton Courts" />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b bg-gradient-to-b from-emerald-950 via-emerald-900 to-background text-white">
                <div
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                        backgroundImage:
                            'radial-gradient(circle at 20% 20%, rgba(52, 211, 153, 0.45), transparent 45%), radial-gradient(circle at 80% 10%, rgba(16, 185, 129, 0.3), transparent 40%)',
                    }}
                />
                <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
                    <div className="grid items-center gap-12 lg:grid-cols-12">
                        <div className="space-y-6 lg:col-span-7">
                            <Badge className="border-emerald-400/30 bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/20">
                                Instant Court Reservations · Real-Time Slots
                            </Badge>
                            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                                Reserve BWF-grade badminton courts in seconds.
                            </h1>
                            <p className="max-w-2xl text-base text-emerald-100/85 sm:text-lg">
                                Browse climate-controlled arenas and sprung
                                maple halls across the city. Compare hourly
                                rates, facilities, and live slot availability
                                with zero double-booking surprises.
                            </p>

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Button
                                    size="lg"
                                    className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400"
                                    asChild
                                >
                                    <Link href="/courts">
                                        Book a court
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                                    asChild
                                >
                                    <Link href="#venues">Explore venues</Link>
                                </Button>
                            </div>

                            <div className="grid grid-cols-3 gap-4 pt-4 sm:max-w-md">
                                <div>
                                    <div className="text-2xl font-bold text-white">
                                        {stats.venues_count}
                                    </div>
                                    <div className="text-xs text-emerald-100/75">
                                        Partner Venues
                                    </div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">
                                        {stats.courts_count}
                                    </div>
                                    <div className="text-xs text-emerald-100/75">
                                        Active Courts
                                    </div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">
                                        {formatPrice(stats.min_price_cents)}+
                                    </div>
                                    <div className="text-xs text-emerald-100/75">
                                        Per Hour
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quick Search Card */}
                        <div className="lg:col-span-5">
                            <Card className="border-white/15 bg-background/95 text-foreground shadow-2xl backdrop-blur-md">
                                <CardContent className="p-6">
                                    <div className="mb-4">
                                        <h2 className="text-lg font-semibold">
                                            Find an available court
                                        </h2>
                                        <p className="text-sm text-muted-foreground">
                                            Filter by location, date, and
                                            preferred session time.
                                        </p>
                                    </div>

                                    <form
                                        onSubmit={handleQuickSearch}
                                        className="space-y-4"
                                    >
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="hero-location"
                                                className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                                            >
                                                <MapPin className="size-3.5" />
                                                Location
                                            </label>
                                            <Select
                                                value={location}
                                                onValueChange={setLocation}
                                            >
                                                <SelectTrigger id="hero-location">
                                                    <SelectValue placeholder="All locations" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">
                                                        All locations
                                                    </SelectItem>
                                                    {locations.map((city) => (
                                                        <SelectItem
                                                            key={city}
                                                            value={city}
                                                        >
                                                            {city}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="space-y-1.5">
                                                <label
                                                    htmlFor="hero-date"
                                                    className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                                                >
                                                    <Calendar className="size-3.5" />
                                                    Date
                                                </label>
                                                <Input
                                                    id="hero-date"
                                                    type="date"
                                                    min={defaultDate}
                                                    max={maxDate}
                                                    value={date}
                                                    onChange={(e) =>
                                                        setDate(e.target.value)
                                                    }
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <label
                                                    htmlFor="hero-time"
                                                    className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                                                >
                                                    <Clock className="size-3.5" />
                                                    Start Time
                                                </label>
                                                <Select
                                                    value={time}
                                                    onValueChange={setTime}
                                                >
                                                    <SelectTrigger id="hero-time">
                                                        <SelectValue placeholder="Any time" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="any">
                                                            Any time
                                                        </SelectItem>
                                                        {timeOptions.map(
                                                            (option) => (
                                                                <SelectItem
                                                                    key={
                                                                        option.value
                                                                    }
                                                                    value={
                                                                        option.value
                                                                    }
                                                                >
                                                                    {
                                                                        option.label
                                                                    }
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        <Button
                                            type="submit"
                                            className="w-full"
                                            size="lg"
                                        >
                                            <Search className="size-4" />
                                            Check Court Availability
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>

            {/* Trust strip */}
            <section className="border-b bg-muted/30">
                <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <Zap className="size-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold">
                                Live Slot Inventory
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Real-time availability locked atomically when
                                you confirm.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <ShieldCheck className="size-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold">
                                Transparent Pricing
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Clear hourly court rates and flexible
                                self-service cancellation rules.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <CheckCircle2 className="size-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold">
                                Pro Surfaces & Gear
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                BWF mats, sprung maple floors, climate control,
                                and stringing bars.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Courts */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            Featured Courts Available Today
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Pick a court to view gallery photos, rules, and open
                            hourly time slots.
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href="/courts">
                            View all courts
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {featuredCourts.map((court) => (
                        <CourtCard
                            key={court.id}
                            court={court}
                            selectedDate={defaultDate}
                        />
                    ))}
                </div>
            </section>

            {/* Venues Section */}
            <section id="venues" className="border-t bg-muted/20">
                <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            Explore Partner Venues
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Three dedicated badminton clubs across Downtown,
                            Waterfront, and Northside.
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        {venues.map((venue) => (
                            <Card
                                key={venue.id}
                                className="overflow-hidden py-0"
                            >
                                <div className="aspect-[16/9] overflow-hidden bg-muted">
                                    <img
                                        src={venue.image_url}
                                        alt={venue.name}
                                        className="size-full object-cover"
                                    />
                                </div>
                                <CardContent className="space-y-3 p-5">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="font-semibold">
                                            {venue.name}
                                        </h3>
                                        <Badge variant="secondary">
                                            {venue.active_courts_count} courts
                                        </Badge>
                                    </div>
                                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <MapPin className="size-3.5 text-primary" />
                                        {venue.address}, {venue.city}
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full"
                                        asChild
                                    >
                                        <Link
                                            href={`/courts?location=${encodeURIComponent(venue.city)}`}
                                        >
                                            Browse {venue.city} courts
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Facilities */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Built for Serious Play & Comfort
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Filter courts by the exact amenities your group needs.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {facilities.map((facility) => (
                        <Link
                            key={facility.id}
                            href={`/courts?facilities[]=${encodeURIComponent(facility.slug)}`}
                            className="flex items-start gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/40"
                        >
                            <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                <FacilityIcon
                                    icon={facility.icon}
                                    className="size-4"
                                />
                            </div>
                            <div>
                                <div className="text-sm font-semibold">
                                    {facility.name}
                                </div>
                                {facility.description && (
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {facility.description}
                                    </p>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </>
    );
}
