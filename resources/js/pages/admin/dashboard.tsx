import { Head, Link } from '@inertiajs/react';
import {
    Building2,
    CalendarCheck2,
    Clock,
    DollarSign,
    TrendingUp,
    Users,
} from 'lucide-react';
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatPrice } from '@/lib/format';
import type { BookingItem } from '@/types/booking';

type Props = {
    stats: {
        total_revenue_cents: number;
        month_revenue_cents: number;
        total_bookings: number;
        upcoming_confirmed: number;
        pending_count: number;
        cancelled_count: number;
        active_courts: number;
        total_courts: number;
        active_venues: number;
        customers_count: number;
    };
    dailyTrend: Array<{
        date: string;
        label: string;
        bookings_count: number;
        revenue_cents: number;
    }>;
    venueBreakdown: Array<{
        id: number;
        name: string;
        city: string;
        courts_count: number;
        bookings_count: number;
        revenue_cents: number;
    }>;
    recentBookings: BookingItem[];
};

export default function AdminDashboard({
    stats,
    dailyTrend,
    venueBreakdown,
    recentBookings,
}: Props) {
    const maxRevenue = Math.max(1, ...dailyTrend.map((d) => d.revenue_cents));

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <Head title="Admin Overview" />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Admin Overview
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Monitor court bookings, revenue performance, and venue
                        operations.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" asChild>
                        <Link href="/admin/courts">Manage Courts</Link>
                    </Button>
                    <Button asChild>
                        <Link href="/admin/bookings">Manage Bookings</Link>
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Revenue
                        </CardTitle>
                        <DollarSign className="size-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatPrice(stats.total_revenue_cents)}
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {formatPrice(stats.month_revenue_cents)} this month
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Bookings
                        </CardTitle>
                        <CalendarCheck2 className="size-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.total_bookings}
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {stats.upcoming_confirmed} upcoming confirmed ·{' '}
                            {stats.cancelled_count} cancelled
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Pending Approvals
                        </CardTitle>
                        <Clock className="size-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.pending_count}
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {stats.active_courts}/{stats.total_courts} courts
                            active across {stats.active_venues} venues
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Registered Players
                        </CardTitle>
                        <Users className="size-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.customers_count}
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Active customer accounts
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
                {/* 7-day Revenue Activity */}
                <Card className="lg:col-span-7">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <TrendingUp className="size-4 text-primary" />
                            7-Day Booking & Revenue Window
                        </CardTitle>
                        <CardDescription>
                            Confirmed and completed court revenue centered
                            around today.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex h-52 items-end gap-3 pt-4">
                            {dailyTrend.map((day) => {
                                const heightPct = Math.max(
                                    day.revenue_cents > 0 ? 12 : 4,
                                    Math.round(
                                        (day.revenue_cents / maxRevenue) * 100,
                                    ),
                                );

                                return (
                                    <div
                                        key={day.date}
                                        className="flex flex-1 flex-col items-center gap-2"
                                    >
                                        <span className="text-[11px] font-medium text-muted-foreground">
                                            {day.revenue_cents > 0
                                                ? formatPrice(day.revenue_cents)
                                                : '$0'}
                                        </span>
                                        <div className="flex h-32 w-full items-end rounded-md bg-muted/40 p-1">
                                            <div
                                                className="w-full rounded-sm bg-primary transition-all"
                                                style={{
                                                    height: `${heightPct}%`,
                                                }}
                                                title={`${day.label}: ${day.bookings_count} bookings (${formatPrice(day.revenue_cents)})`}
                                            />
                                        </div>
                                        <div className="text-center">
                                            <div className="text-xs font-medium">
                                                {day.label}
                                            </div>
                                            <div className="text-[10px] text-muted-foreground">
                                                {day.bookings_count} slots
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Venue Revenue Breakdown */}
                <Card className="lg:col-span-5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Building2 className="size-4 text-primary" />
                            Revenue by Venue
                        </CardTitle>
                        <CardDescription>
                            Performance across partner locations.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {venueBreakdown.map((venue) => (
                            <div
                                key={venue.id}
                                className="flex items-center justify-between rounded-lg border p-3"
                            >
                                <div>
                                    <div className="font-medium">
                                        {venue.name}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {venue.city} · {venue.courts_count}{' '}
                                        courts · {venue.bookings_count} bookings
                                    </div>
                                </div>
                                <div className="text-base font-bold text-primary">
                                    {formatPrice(venue.revenue_cents)}
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            {/* Recent Bookings */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Recent Bookings</CardTitle>
                        <CardDescription>
                            Latest reservations across all venues.
                        </CardDescription>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/admin/bookings">View all</Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Reference</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Court</TableHead>
                                <TableHead>Date & Time</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentBookings.map((booking) => (
                                <TableRow key={booking.id}>
                                    <TableCell className="font-mono text-xs">
                                        {booking.reference}
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium">
                                            {booking.user.name}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {booking.user.email}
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
                                        {formatPrice(booking.total_price_cents)}
                                    </TableCell>
                                    <TableCell>
                                        <BookingStatusBadge
                                            status={booking.status}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
