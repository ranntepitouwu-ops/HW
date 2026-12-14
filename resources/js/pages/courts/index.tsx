import { Head, router } from '@inertiajs/react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CourtCard } from '@/components/court-card';
import { FacilityIcon } from '@/components/facility-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import type { CourtCardItem, FacilitySummary } from '@/types/booking';

type Filters = {
    search: string;
    date: string;
    time: string;
    location: string;
    max_price: string;
    facilities: string[];
    indoor: string;
    sort: string;
};

type Props = {
    courts: CourtCardItem[];
    filters: Filters;
    locations: string[];
    facilities: FacilitySummary[];
    timeOptions: Array<{ value: string; label: string }>;
    minDate: string;
    maxDate: string;
};

export default function CourtsIndex({
    courts,
    filters,
    locations,
    facilities,
    timeOptions,
    minDate,
    maxDate,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [date, setDate] = useState(filters.date);
    const [time, setTime] = useState(filters.time || 'any');
    const [location, setLocation] = useState(filters.location || 'all');
    const [maxPrice, setMaxPrice] = useState(filters.max_price);
    const [selectedFacilities, setSelectedFacilities] = useState<string[]>(
        filters.facilities,
    );
    const [indoor, setIndoor] = useState(filters.indoor || 'all');
    const [sort, setSort] = useState(filters.sort || 'recommended');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const removeStart = router.on('start', () => setIsLoading(true));
        const removeFinish = router.on('finish', () => setIsLoading(false));
        return () => {
            removeStart();
            removeFinish();
        };
    }, []);

    const applyFilters = (
        overrides: Partial<{
            search: string;
            date: string;
            time: string;
            location: string;
            max_price: string;
            facilities: string[];
            indoor: string;
            sort: string;
        }> = {},
    ) => {
        const next = {
            search,
            date,
            time,
            location,
            max_price: maxPrice,
            facilities: selectedFacilities,
            indoor,
            sort,
            ...overrides,
        };

        const query: Record<string, string | string[]> = {};
        if (next.search.trim()) query.search = next.search.trim();
        if (next.date) query.date = next.date;
        if (next.time && next.time !== 'any') query.time = next.time;
        if (next.location && next.location !== 'all')
            query.location = next.location;
        if (next.max_price) query.max_price = next.max_price;
        if (next.facilities.length > 0) query.facilities = next.facilities;
        if (next.indoor && next.indoor !== 'all') query.indoor = next.indoor;
        if (next.sort && next.sort !== 'recommended') query.sort = next.sort;

        router.get('/courts', query, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReset = () => {
        setSearch('');
        setDate(minDate);
        setTime('any');
        setLocation('all');
        setMaxPrice('');
        setSelectedFacilities([]);
        setIndoor('all');
        setSort('recommended');

        router.get('/courts', { date: minDate });
    };

    const toggleFacility = (slug: string) => {
        const updated = selectedFacilities.includes(slug)
            ? selectedFacilities.filter((item) => item !== slug)
            : [...selectedFacilities, slug];
        setSelectedFacilities(updated);
        applyFilters({ facilities: updated });
    };

    const activeFilterCount =
        (search ? 1 : 0) +
        (time !== 'any' ? 1 : 0) +
        (location !== 'all' ? 1 : 0) +
        (maxPrice ? 1 : 0) +
        (indoor !== 'all' ? 1 : 0) +
        selectedFacilities.length;

    return (
        <>
            <Head title="Browse Badminton Courts" />

            <div className="border-b bg-muted/30">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">
                                Browse Badminton Courts
                            </h1>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Filter by date, time slot, location, hourly
                                price, and club facilities.
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary">
                                {courts.length}{' '}
                                {courts.length === 1 ? 'court' : 'courts'} found
                            </Badge>
                            {activeFilterCount > 0 && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleReset}
                                >
                                    <RotateCcw className="size-3.5" />
                                    Reset ({activeFilterCount})
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Top Search Bar */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters();
                        }}
                        className="mt-6 grid gap-3 rounded-xl border bg-card p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5"
                    >
                        <div className="lg:col-span-2">
                            <Label htmlFor="filter-search" className="sr-only">
                                Search courts or venues
                            </Label>
                            <div className="relative">
                                <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                                <Input
                                    id="filter-search"
                                    placeholder="Search court, venue, or surface..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="filter-date" className="sr-only">
                                Date
                            </Label>
                            <Input
                                id="filter-date"
                                type="date"
                                min={minDate}
                                max={maxDate}
                                value={date}
                                onChange={(e) => {
                                    setDate(e.target.value);
                                    applyFilters({ date: e.target.value });
                                }}
                            />
                        </div>

                        <div>
                            <Label htmlFor="filter-time" className="sr-only">
                                Time slot
                            </Label>
                            <Select
                                value={time}
                                onValueChange={(value) => {
                                    setTime(value);
                                    applyFilters({ time: value });
                                }}
                            >
                                <SelectTrigger id="filter-time">
                                    <SelectValue placeholder="Any time" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="any">
                                        Any time
                                    </SelectItem>
                                    {timeOptions.map((opt) => (
                                        <SelectItem
                                            key={opt.value}
                                            value={opt.value}
                                        >
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <Button type="submit">
                            <Filter className="size-4" />
                            Apply Search
                        </Button>
                    </form>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid gap-8 lg:grid-cols-12">
                    {/* Sidebar Filters */}
                    <aside className="lg:col-span-3">
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <SlidersHorizontal className="size-4 text-primary" />
                                    Filters
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="filter-location">
                                        Location
                                    </Label>
                                    <Select
                                        value={location}
                                        onValueChange={(value) => {
                                            setLocation(value);
                                            applyFilters({ location: value });
                                        }}
                                    >
                                        <SelectTrigger id="filter-location">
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

                                <div className="space-y-2">
                                    <Label htmlFor="filter-max-price">
                                        Max Hourly Price (USD)
                                    </Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="filter-max-price"
                                            type="number"
                                            min={5}
                                            max={500}
                                            placeholder="e.g. 30"
                                            value={maxPrice}
                                            onChange={(e) =>
                                                setMaxPrice(e.target.value)
                                            }
                                        />
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            onClick={() => applyFilters()}
                                        >
                                            Go
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="filter-indoor">
                                        Court Environment
                                    </Label>
                                    <Select
                                        value={indoor}
                                        onValueChange={(value) => {
                                            setIndoor(value);
                                            applyFilters({ indoor: value });
                                        }}
                                    >
                                        <SelectTrigger id="filter-indoor">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Indoor & Outdoor
                                            </SelectItem>
                                            <SelectItem value="indoor">
                                                Indoor only
                                            </SelectItem>
                                            <SelectItem value="outdoor">
                                                Outdoor only
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="filter-sort">Sort by</Label>
                                    <Select
                                        value={sort}
                                        onValueChange={(value) => {
                                            setSort(value);
                                            applyFilters({ sort: value });
                                        }}
                                    >
                                        <SelectTrigger id="filter-sort">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="recommended">
                                                Recommended
                                            </SelectItem>
                                            <SelectItem value="price_asc">
                                                Price: Low to High
                                            </SelectItem>
                                            <SelectItem value="price_desc">
                                                Price: High to Low
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-3">
                                    <Label>Facilities</Label>
                                    <div className="space-y-2.5">
                                        {facilities.map((facility) => {
                                            const checked =
                                                selectedFacilities.includes(
                                                    facility.slug,
                                                );
                                            return (
                                                <label
                                                    key={facility.id}
                                                    className="flex cursor-pointer items-center gap-2.5 text-sm"
                                                >
                                                    <Checkbox
                                                        checked={checked}
                                                        onCheckedChange={() =>
                                                            toggleFacility(
                                                                facility.slug,
                                                            )
                                                        }
                                                    />
                                                    <FacilityIcon
                                                        icon={facility.icon}
                                                        className="size-3.5 text-muted-foreground"
                                                    />
                                                    <span>{facility.name}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </aside>

                    {/* Court Results */}
                    <div className="lg:col-span-9">
                        {isLoading ? (
                            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                                {[1, 2, 3, 4, 5, 6].map((idx) => (
                                    <Card
                                        key={idx}
                                        className="overflow-hidden py-0"
                                    >
                                        <Skeleton className="aspect-[16/10] w-full rounded-none" />
                                        <div className="space-y-3 p-5">
                                            <Skeleton className="h-5 w-2/3" />
                                            <Skeleton className="h-4 w-1/2" />
                                            <Skeleton className="h-9 w-full" />
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        ) : courts.length === 0 ? (
                            <Card className="py-14 text-center">
                                <CardContent className="space-y-3">
                                    <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
                                        <Search className="size-5 text-muted-foreground" />
                                    </div>
                                    <h2 className="text-lg font-semibold">
                                        No courts match your filters
                                    </h2>
                                    <p className="mx-auto max-w-md text-sm text-muted-foreground">
                                        Try picking a different time slot,
                                        clearing a facility requirement, or
                                        increasing your max hourly rate.
                                    </p>
                                    <Button
                                        variant="outline"
                                        onClick={handleReset}
                                    >
                                        Clear all filters
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                                {courts.map((court) => (
                                    <CourtCard
                                        key={court.id}
                                        court={court}
                                        selectedDate={date}
                                        selectedTime={
                                            time !== 'any' ? time : undefined
                                        }
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
