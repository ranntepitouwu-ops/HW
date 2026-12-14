import { Link } from '@inertiajs/react';
import { CalendarCheck, Clock, MapPin } from 'lucide-react';
import { FacilityIcon } from '@/components/facility-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from '@/components/ui/card';
import { formatPrice } from '@/lib/format';
import type { CourtCardItem } from '@/types/booking';

type Props = {
    court: CourtCardItem;
    selectedDate?: string;
    selectedTime?: string;
};

export function CourtCard({ court, selectedDate, selectedTime }: Props) {
    const query = new URLSearchParams();
    if (selectedDate) {
        query.set('date', selectedDate);
    }
    if (selectedTime) {
        query.set('time', selectedTime);
    }
    const queryString = query.toString();
    const href = `/courts/${court.id}${queryString ? `?${queryString}` : ''}`;

    return (
        <Card className="group flex flex-col overflow-hidden border-border/80 py-0 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
            <Link
                href={href}
                className="relative block aspect-[16/10] overflow-hidden bg-muted"
            >
                <img
                    src={court.primary_photo}
                    alt={`${court.name} at ${court.venue.name}`}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <Badge className="bg-background/90 text-foreground backdrop-blur-sm hover:bg-background">
                        {court.surface_type}
                    </Badge>
                    <Badge
                        variant="secondary"
                        className="bg-background/90 text-foreground backdrop-blur-sm"
                    >
                        {court.is_indoor ? 'Indoor' : 'Outdoor'}
                    </Badge>
                </div>
                <div className="absolute right-3 bottom-3 rounded-lg bg-background/95 px-2.5 py-1 text-sm font-semibold shadow-sm backdrop-blur-sm">
                    {formatPrice(court.hourly_rate_cents)}
                    <span className="text-xs font-normal text-muted-foreground">
                        /hr
                    </span>
                </div>
            </Link>

            <CardHeader className="gap-1 px-5 pt-4 pb-2">
                <div className="flex items-start justify-between gap-2">
                    <Link
                        href={href}
                        className="text-lg font-semibold tracking-tight transition-colors group-hover:text-primary"
                    >
                        {court.name}
                    </Link>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0 text-primary" />
                    <span className="truncate">
                        {court.venue.name} · {court.venue.city}
                    </span>
                </div>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col gap-3 px-5 pb-3">
                {court.description && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                        {court.description}
                    </p>
                )}

                <div className="flex flex-wrap gap-1.5">
                    {court.facilities.slice(0, 4).map((facility) => (
                        <span
                            key={facility.id}
                            className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                        >
                            <FacilityIcon
                                icon={facility.icon}
                                className="size-3"
                            />
                            {facility.name}
                        </span>
                    ))}
                    {court.facilities.length > 4 && (
                        <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                            +{court.facilities.length - 4} more
                        </span>
                    )}
                </div>

                <div className="mt-auto flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-xs">
                    {court.available_slots_count > 0 ? (
                        <>
                            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                                <CalendarCheck className="size-3.5" />
                                {court.available_slots_count} open{' '}
                                {court.available_slots_count === 1
                                    ? 'slot'
                                    : 'slots'}
                            </span>
                            {court.next_available_slot && (
                                <span className="inline-flex items-center gap-1 text-muted-foreground">
                                    <Clock className="size-3" />
                                    Next: {court.next_available_slot.start_time}
                                </span>
                            )}
                        </>
                    ) : (
                        <span className="font-medium text-muted-foreground">
                            {court.is_open_on_date
                                ? 'Fully booked on selected date'
                                : 'Closed on selected date'}
                        </span>
                    )}
                </div>
            </CardContent>

            <CardFooter className="border-t px-5 py-3">
                <Button asChild className="w-full">
                    <Link href={href}>View Slots & Book</Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
