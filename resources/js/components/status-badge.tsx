import { Badge } from '@/components/ui/badge';
import type { BookingStatus } from '@/types/booking';

const bookingStatusClasses: Record<BookingStatus, string> = {
    confirmed:
        'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    pending:
        'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300',
    cancelled: 'border-destructive/30 bg-destructive/15 text-destructive',
    completed:
        'border-slate-500/30 bg-slate-500/15 text-slate-700 dark:text-slate-300',
};

const bookingStatusLabels: Record<BookingStatus, string> = {
    confirmed: 'Confirmed',
    pending: 'Pending',
    cancelled: 'Cancelled',
    completed: 'Completed',
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
    return (
        <Badge variant="outline" className={bookingStatusClasses[status] ?? ''}>
            {bookingStatusLabels[status] ?? status}
        </Badge>
    );
}

const courtStatusClasses: Record<
    'active' | 'maintenance' | 'inactive',
    string
> = {
    active: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    maintenance:
        'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300',
    inactive:
        'border-slate-500/30 bg-slate-500/15 text-slate-700 dark:text-slate-300',
};

export function CourtStatusBadge({
    status,
}: {
    status: 'active' | 'maintenance' | 'inactive';
}) {
    return (
        <Badge variant="outline" className={courtStatusClasses[status]}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
    );
}
