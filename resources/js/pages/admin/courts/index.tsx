import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { CourtStatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Switch } from '@/components/ui/switch';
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
import type { CourtPhotoItem } from '@/types/booking';

type AdminCourt = {
    id: number;
    venue_id: number;
    venue_name: string;
    name: string;
    surface_type: string;
    is_indoor: boolean;
    hourly_rate_cents: number;
    hourly_rate_dollars: string;
    description: string | null;
    rules: string | null;
    status: 'active' | 'maintenance' | 'inactive';
    sort_order: number;
    bookings_count: number;
    primary_photo: string;
    facility_ids: number[];
    facilities: Array<{ id: number; name: string; icon: string }>;
    photos: CourtPhotoItem[];
};

type Props = {
    courts: AdminCourt[];
    venues: Array<{ id: number; name: string }>;
    facilities: Array<{ id: number; name: string; icon: string }>;
};

const defaultPhoto: CourtPhotoItem = {
    url: '/images/courts/court-bwf-pro.svg',
    caption: 'Main court view',
    is_primary: true,
};

export default function AdminCourtsIndex({
    courts,
    venues,
    facilities,
}: Props) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingCourt, setEditingCourt] = useState<AdminCourt | null>(null);

    const form = useForm({
        venue_id: venues[0]?.id ?? 1,
        name: '',
        surface_type: 'BWF Pro Mat',
        is_indoor: true,
        hourly_rate_dollars: '25.00',
        description: '',
        rules: 'Non-marking court shoes required.\nNo food or open drinks on court.',
        status: 'active' as 'active' | 'maintenance' | 'inactive',
        sort_order: 0,
        facility_ids: [] as number[],
        photos: [defaultPhoto] as CourtPhotoItem[],
    });

    const openCreate = () => {
        setEditingCourt(null);
        form.setData({
            venue_id: venues[0]?.id ?? 1,
            name: '',
            surface_type: 'BWF Pro Mat',
            is_indoor: true,
            hourly_rate_dollars: '25.00',
            description: '',
            rules: 'Non-marking court shoes required.\nNo food or open drinks on court.',
            status: 'active',
            sort_order: 0,
            facility_ids: [],
            photos: [defaultPhoto],
        });
        form.clearErrors();
        setDialogOpen(true);
    };

    const openEdit = (court: AdminCourt) => {
        setEditingCourt(court);
        form.setData({
            venue_id: court.venue_id,
            name: court.name,
            surface_type: court.surface_type,
            is_indoor: court.is_indoor,
            hourly_rate_dollars: court.hourly_rate_dollars,
            description: court.description ?? '',
            rules: court.rules ?? '',
            status: court.status,
            sort_order: court.sort_order,
            facility_ids: court.facility_ids,
            photos: court.photos.length > 0 ? court.photos : [defaultPhoto],
        });
        form.clearErrors();
        setDialogOpen(true);
    };

    const toggleFacility = (id: number) => {
        const exists = form.data.facility_ids.includes(id);
        form.setData(
            'facility_ids',
            exists
                ? form.data.facility_ids.filter((item) => item !== id)
                : [...form.data.facility_ids, id],
        );
    };

    const addPhoto = () => {
        form.setData('photos', [
            ...form.data.photos,
            {
                url: '/images/courts/court-lounge-amenities.svg',
                caption: '',
                is_primary: form.data.photos.length === 0,
            },
        ]);
    };

    const updatePhoto = (
        index: number,
        field: 'url' | 'caption',
        value: string,
    ) => {
        form.setData(
            'photos',
            form.data.photos.map((photo, idx) =>
                idx === index ? { ...photo, [field]: value } : photo,
            ),
        );
    };

    const setPrimaryPhoto = (index: number) => {
        form.setData(
            'photos',
            form.data.photos.map((photo, idx) => ({
                ...photo,
                is_primary: idx === index,
            })),
        );
    };

    const removePhoto = (index: number) => {
        const next = form.data.photos.filter((_, idx) => idx !== index);
        if (next.length > 0 && !next.some((p) => p.is_primary)) {
            next[0] = { ...next[0], is_primary: true };
        }
        form.setData('photos', next);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingCourt) {
            form.put(`/admin/courts/${editingCourt.id}`, {
                preserveScroll: true,
                onSuccess: () => setDialogOpen(false),
            });
        } else {
            form.post('/admin/courts', {
                preserveScroll: true,
                onSuccess: () => setDialogOpen(false),
            });
        }
    };

    const handleDelete = (court: AdminCourt) => {
        if (!confirm(`Delete court "${court.name}"?`)) return;
        router.delete(`/admin/courts/${court.id}`, { preserveScroll: true });
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <Head title="Manage Courts & Pricing" />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Courts, Pricing & Galleries
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Create courts, adjust hourly prices, assign facilities,
                        and manage court photos.
                    </p>
                </div>
                <Button onClick={openCreate}>
                    <Plus className="size-4" />
                    Add Court
                </Button>
            </div>

            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Court</TableHead>
                                <TableHead>Venue</TableHead>
                                <TableHead>Surface</TableHead>
                                <TableHead>Hourly Rate</TableHead>
                                <TableHead>Facilities</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {courts.map((court) => (
                                <TableRow key={court.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={court.primary_photo}
                                                alt={court.name}
                                                className="h-10 w-16 rounded-md border object-cover"
                                            />
                                            <div>
                                                <div className="font-medium">
                                                    {court.name}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {court.bookings_count}{' '}
                                                    bookings
                                                </div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{court.venue_name}</TableCell>
                                    <TableCell>
                                        <div>{court.surface_type}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {court.is_indoor
                                                ? 'Indoor'
                                                : 'Outdoor'}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-semibold text-primary">
                                        {formatPrice(court.hourly_rate_cents)}
                                        /hr
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        {court.facilities.length} assigned
                                    </TableCell>
                                    <TableCell>
                                        <CourtStatusBadge
                                            status={court.status}
                                        />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => openEdit(court)}
                                            >
                                                <Pencil className="size-3.5" />
                                                Edit
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() =>
                                                    handleDelete(court)
                                                }
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>
                                {editingCourt ? 'Edit Court' : 'Create Court'}
                            </DialogTitle>
                            <DialogDescription>
                                Configure court surface, hourly rate,
                                facilities, and gallery photos.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Venue</Label>
                                <Select
                                    value={String(form.data.venue_id)}
                                    onValueChange={(v) =>
                                        form.setData('venue_id', Number(v))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {venues.map((v) => (
                                            <SelectItem
                                                key={v.id}
                                                value={String(v.id)}
                                            >
                                                {v.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.venue_id} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="court-name">Court Name</Label>
                                <Input
                                    id="court-name"
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData('name', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="court-surface">
                                    Surface Type
                                </Label>
                                <Input
                                    id="court-surface"
                                    value={form.data.surface_type}
                                    onChange={(e) =>
                                        form.setData(
                                            'surface_type',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="court-price">
                                    Hourly Price (USD)
                                </Label>
                                <Input
                                    id="court-price"
                                    type="number"
                                    step="0.50"
                                    min="5"
                                    max="500"
                                    value={form.data.hourly_rate_dollars}
                                    onChange={(e) =>
                                        form.setData(
                                            'hourly_rate_dollars',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={form.errors.hourly_rate_dollars}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label>Status</Label>
                                <Select
                                    value={form.data.status}
                                    onValueChange={(v) =>
                                        form.setData(
                                            'status',
                                            v as
                                                | 'active'
                                                | 'maintenance'
                                                | 'inactive',
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">
                                            Active
                                        </SelectItem>
                                        <SelectItem value="maintenance">
                                            Maintenance
                                        </SelectItem>
                                        <SelectItem value="inactive">
                                            Inactive
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-center justify-between rounded-lg border p-3">
                                <Label htmlFor="court-indoor">
                                    Indoor Court
                                </Label>
                                <Switch
                                    id="court-indoor"
                                    checked={form.data.is_indoor}
                                    onCheckedChange={(checked) =>
                                        form.setData('is_indoor', checked)
                                    }
                                />
                            </div>

                            <div className="space-y-1.5 sm:col-span-2">
                                <Label htmlFor="court-desc">Description</Label>
                                <Textarea
                                    id="court-desc"
                                    value={form.data.description}
                                    onChange={(e) =>
                                        form.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>

                            <div className="space-y-1.5 sm:col-span-2">
                                <Label htmlFor="court-rules">
                                    Court Rules (one per line)
                                </Label>
                                <Textarea
                                    id="court-rules"
                                    value={form.data.rules}
                                    onChange={(e) =>
                                        form.setData('rules', e.target.value)
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Facilities</Label>
                            <div className="grid grid-cols-2 gap-2 rounded-lg border p-3">
                                {facilities.map((facility) => (
                                    <label
                                        key={facility.id}
                                        className="flex cursor-pointer items-center gap-2 text-sm"
                                    >
                                        <Checkbox
                                            checked={form.data.facility_ids.includes(
                                                facility.id,
                                            )}
                                            onCheckedChange={() =>
                                                toggleFacility(facility.id)
                                            }
                                        />
                                        <span>{facility.name}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label>Photo Gallery</Label>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={addPhoto}
                                >
                                    <Plus className="size-3.5" />
                                    Add Photo
                                </Button>
                            </div>
                            <div className="space-y-2">
                                {form.data.photos.map((photo, idx) => (
                                    <div
                                        key={idx}
                                        className="grid gap-2 rounded-lg border p-2.5 sm:grid-cols-12"
                                    >
                                        <Input
                                            className="sm:col-span-5"
                                            placeholder="/images/courts/court-bwf-pro.svg"
                                            value={photo.url}
                                            onChange={(e) =>
                                                updatePhoto(
                                                    idx,
                                                    'url',
                                                    e.target.value,
                                                )
                                            }
                                            required
                                        />
                                        <Input
                                            className="sm:col-span-4"
                                            placeholder="Caption"
                                            value={photo.caption ?? ''}
                                            onChange={(e) =>
                                                updatePhoto(
                                                    idx,
                                                    'caption',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <div className="flex items-center justify-end gap-2 sm:col-span-3">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant={
                                                    photo.is_primary
                                                        ? 'default'
                                                        : 'outline'
                                                }
                                                onClick={() =>
                                                    setPrimaryPhoto(idx)
                                                }
                                            >
                                                Primary
                                            </Button>
                                            {form.data.photos.length > 1 && (
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        removePhoto(idx)
                                                    }
                                                >
                                                    <Trash2 className="size-4 text-destructive" />
                                                </Button>
                                            )}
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
                                {editingCourt ? 'Save Changes' : 'Create Court'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
