import { Head, router, useForm } from '@inertiajs/react';
import { Building2, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { OpeningHourItem } from '@/types/booking';

type VenueItem = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    address: string;
    city: string;
    postal_code: string | null;
    phone: string | null;
    email: string | null;
    image_url: string;
    is_active: boolean;
    courts_count: number;
    opening_hours: OpeningHourItem[];
};

const defaultOpeningHours: OpeningHourItem[] = [
    {
        day_of_week: 1,
        day_name: 'Monday',
        open_time: '07:00',
        close_time: '22:00',
        is_closed: false,
    },
    {
        day_of_week: 2,
        day_name: 'Tuesday',
        open_time: '07:00',
        close_time: '22:00',
        is_closed: false,
    },
    {
        day_of_week: 3,
        day_name: 'Wednesday',
        open_time: '07:00',
        close_time: '22:00',
        is_closed: false,
    },
    {
        day_of_week: 4,
        day_name: 'Thursday',
        open_time: '07:00',
        close_time: '22:00',
        is_closed: false,
    },
    {
        day_of_week: 5,
        day_name: 'Friday',
        open_time: '07:00',
        close_time: '22:00',
        is_closed: false,
    },
    {
        day_of_week: 6,
        day_name: 'Saturday',
        open_time: '08:00',
        close_time: '22:00',
        is_closed: false,
    },
    {
        day_of_week: 0,
        day_name: 'Sunday',
        open_time: '08:00',
        close_time: '21:00',
        is_closed: false,
    },
];

export default function AdminVenuesIndex({ venues }: { venues: VenueItem[] }) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingVenue, setEditingVenue] = useState<VenueItem | null>(null);

    const form = useForm({
        name: '',
        description: '',
        address: '',
        city: '',
        postal_code: '',
        phone: '',
        email: '',
        image_url: '/images/courts/venue-arena.svg',
        is_active: true,
        opening_hours: defaultOpeningHours,
    });

    const openCreate = () => {
        setEditingVenue(null);
        form.setData({
            name: '',
            description: '',
            address: '',
            city: '',
            postal_code: '',
            phone: '',
            email: '',
            image_url: '/images/courts/venue-arena.svg',
            is_active: true,
            opening_hours: defaultOpeningHours,
        });
        form.clearErrors();
        setDialogOpen(true);
    };

    const openEdit = (venue: VenueItem) => {
        setEditingVenue(venue);
        form.setData({
            name: venue.name,
            description: venue.description ?? '',
            address: venue.address,
            city: venue.city,
            postal_code: venue.postal_code ?? '',
            phone: venue.phone ?? '',
            email: venue.email ?? '',
            image_url: venue.image_url,
            is_active: venue.is_active,
            opening_hours: venue.opening_hours,
        });
        form.clearErrors();
        setDialogOpen(true);
    };

    const updateHour = (
        dayOfWeek: number,
        field: 'open_time' | 'close_time' | 'is_closed',
        value: string | boolean,
    ) => {
        form.setData(
            'opening_hours',
            form.data.opening_hours.map((item) =>
                item.day_of_week === dayOfWeek
                    ? { ...item, [field]: value }
                    : item,
            ),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingVenue) {
            form.put(`/admin/venues/${editingVenue.id}`, {
                preserveScroll: true,
                onSuccess: () => setDialogOpen(false),
            });
        } else {
            form.post('/admin/venues', {
                preserveScroll: true,
                onSuccess: () => setDialogOpen(false),
            });
        }
    };

    const handleDelete = (venue: VenueItem) => {
        if (!confirm(`Delete venue "${venue.name}"?`)) return;
        router.delete(`/admin/venues/${venue.id}`, { preserveScroll: true });
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <Head title="Manage Venues & Opening Hours" />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Venues & Opening Hours
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Configure club locations, contact info, and weekly court
                        operating schedules.
                    </p>
                </div>
                <Button onClick={openCreate}>
                    <Plus className="size-4" />
                    Add Venue
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {venues.map((venue) => (
                    <Card
                        key={venue.id}
                        className="flex flex-col overflow-hidden py-0"
                    >
                        <div className="aspect-[16/9] overflow-hidden bg-muted">
                            <img
                                src={venue.image_url}
                                alt={venue.name}
                                className="size-full object-cover"
                            />
                        </div>
                        <CardHeader className="px-5 pt-4 pb-2">
                            <div className="flex items-start justify-between gap-2">
                                <CardTitle className="text-lg">
                                    {venue.name}
                                </CardTitle>
                                <Badge
                                    variant={
                                        venue.is_active
                                            ? 'default'
                                            : 'secondary'
                                    }
                                >
                                    {venue.is_active ? 'Active' : 'Inactive'}
                                </Badge>
                            </div>
                            <CardDescription className="flex items-center gap-1.5">
                                <MapPin className="size-3.5 text-primary" />
                                {venue.address}, {venue.city}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-1 flex-col gap-4 px-5 pb-5">
                            <div className="space-y-1 rounded-lg border bg-muted/30 p-3 text-xs">
                                {venue.opening_hours.map((h) => (
                                    <div
                                        key={h.day_of_week}
                                        className="flex justify-between"
                                    >
                                        <span className="text-muted-foreground">
                                            {h.day_name}
                                        </span>
                                        <span className="font-medium">
                                            {h.is_closed
                                                ? 'Closed'
                                                : `${h.open_time} - ${h.close_time}`}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-auto flex items-center justify-between pt-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                    <Building2 className="size-3.5" />
                                    {venue.courts_count} courts
                                </span>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => openEdit(venue)}
                                    >
                                        <Pencil className="size-3.5" />
                                        Edit
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => handleDelete(venue)}
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>
                                {editingVenue ? 'Edit Venue' : 'Create Venue'}
                            </DialogTitle>
                            <DialogDescription>
                                Set venue details and 7-day court opening hours.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label htmlFor="venue-name">Venue Name</Label>
                                <Input
                                    id="venue-name"
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData('name', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="venue-address">Address</Label>
                                <Input
                                    id="venue-address"
                                    value={form.data.address}
                                    onChange={(e) =>
                                        form.setData('address', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.address} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="venue-city">
                                    City / District
                                </Label>
                                <Input
                                    id="venue-city"
                                    value={form.data.city}
                                    onChange={(e) =>
                                        form.setData('city', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.city} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="venue-phone">Phone</Label>
                                <Input
                                    id="venue-phone"
                                    value={form.data.phone}
                                    onChange={(e) =>
                                        form.setData('phone', e.target.value)
                                    }
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="venue-email">Email</Label>
                                <Input
                                    id="venue-email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData('email', e.target.value)
                                    }
                                />
                            </div>

                            <div className="space-y-1.5 sm:col-span-2">
                                <Label htmlFor="venue-image">
                                    Cover Image URL
                                </Label>
                                <Input
                                    id="venue-image"
                                    value={form.data.image_url}
                                    onChange={(e) =>
                                        form.setData(
                                            'image_url',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>

                            <div className="space-y-1.5 sm:col-span-2">
                                <Label htmlFor="venue-desc">Description</Label>
                                <Textarea
                                    id="venue-desc"
                                    value={form.data.description}
                                    onChange={(e) =>
                                        form.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between rounded-lg border p-3 sm:col-span-2">
                                <div>
                                    <Label htmlFor="venue-active">
                                        Venue Active
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Inactive venues hide all their courts
                                        from booking.
                                    </p>
                                </div>
                                <Switch
                                    id="venue-active"
                                    checked={form.data.is_active}
                                    onCheckedChange={(checked) =>
                                        form.setData('is_active', checked)
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Weekly Opening Hours</Label>
                            <div className="space-y-2 rounded-lg border p-3">
                                {form.data.opening_hours.map((hour) => (
                                    <div
                                        key={hour.day_of_week}
                                        className="grid grid-cols-12 items-center gap-2 text-sm"
                                    >
                                        <span className="col-span-4 font-medium">
                                            {hour.day_name}
                                        </span>
                                        <div className="col-span-3">
                                            <Input
                                                type="time"
                                                value={hour.open_time}
                                                disabled={hour.is_closed}
                                                onChange={(e) =>
                                                    updateHour(
                                                        hour.day_of_week,
                                                        'open_time',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="col-span-3">
                                            <Input
                                                type="time"
                                                value={hour.close_time}
                                                disabled={hour.is_closed}
                                                onChange={(e) =>
                                                    updateHour(
                                                        hour.day_of_week,
                                                        'close_time',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="col-span-2 flex items-center justify-end gap-1.5">
                                            <Switch
                                                checked={!hour.is_closed}
                                                onCheckedChange={(open) =>
                                                    updateHour(
                                                        hour.day_of_week,
                                                        'is_closed',
                                                        !open,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing && <Spinner />}
                                {editingVenue ? 'Save Changes' : 'Create Venue'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
