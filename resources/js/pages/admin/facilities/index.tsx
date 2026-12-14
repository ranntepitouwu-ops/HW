import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FacilityIcon } from '@/components/facility-icon';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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

type FacilityItem = {
    id: number;
    name: string;
    slug: string;
    icon: string;
    description: string | null;
    courts_count: number;
};

const iconOptions = [
    { value: 'snowflake', label: 'Air Conditioning' },
    { value: 'car', label: 'Parking' },
    { value: 'shower-head', label: 'Showers & Lockers' },
    { value: 'shopping-bag', label: 'Pro Shop' },
    { value: 'coffee', label: 'Cafe & Hydration' },
    { value: 'wifi', label: 'Wi-Fi' },
    { value: 'trophy', label: 'Scoreboard' },
    { value: 'sparkles', label: 'Equipment Rental' },
];

export default function AdminFacilitiesIndex({
    facilities,
}: {
    facilities: FacilityItem[];
}) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingFacility, setEditingFacility] = useState<FacilityItem | null>(
        null,
    );

    const form = useForm({
        name: '',
        icon: 'sparkles',
        description: '',
    });

    const openCreate = () => {
        setEditingFacility(null);
        form.setData({ name: '', icon: 'sparkles', description: '' });
        form.clearErrors();
        setDialogOpen(true);
    };

    const openEdit = (facility: FacilityItem) => {
        setEditingFacility(facility);
        form.setData({
            name: facility.name,
            icon: facility.icon,
            description: facility.description ?? '',
        });
        form.clearErrors();
        setDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingFacility) {
            form.put(`/admin/facilities/${editingFacility.id}`, {
                preserveScroll: true,
                onSuccess: () => setDialogOpen(false),
            });
        } else {
            form.post('/admin/facilities', {
                preserveScroll: true,
                onSuccess: () => setDialogOpen(false),
            });
        }
    };

    const handleDelete = (facility: FacilityItem) => {
        if (!confirm(`Delete facility "${facility.name}"?`)) return;
        router.delete(`/admin/facilities/${facility.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <Head title="Manage Facilities" />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Court Facilities & Amenities
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Manage filterable amenities that appear on court
                        listings and detail pages.
                    </p>
                </div>
                <Button onClick={openCreate}>
                    <Plus className="size-4" />
                    Add Facility
                </Button>
            </div>

            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Facility</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Courts Using</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {facilities.map((facility) => (
                                <TableRow key={facility.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-2.5 font-medium">
                                            <div className="rounded-md bg-primary/10 p-1.5 text-primary">
                                                <FacilityIcon
                                                    icon={facility.icon}
                                                    className="size-4"
                                                />
                                            </div>
                                            {facility.name}
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-md whitespace-normal text-muted-foreground">
                                        {facility.description ?? '—'}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">
                                            {facility.courts_count} courts
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    openEdit(facility)
                                                }
                                            >
                                                <Pencil className="size-3.5" />
                                                Edit
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() =>
                                                    handleDelete(facility)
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
                <DialogContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>
                                {editingFacility
                                    ? 'Edit Facility'
                                    : 'Create Facility'}
                            </DialogTitle>
                            <DialogDescription>
                                Facilities can be attached to courts and used as
                                search filters.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-2">
                            <Label htmlFor="facility-name">Name</Label>
                            <Input
                                id="facility-name"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                required
                            />
                            <InputError message={form.errors.name} />
                        </div>

                        <div className="space-y-2">
                            <Label>Icon</Label>
                            <Select
                                value={form.data.icon}
                                onValueChange={(v) => form.setData('icon', v)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {iconOptions.map((opt) => (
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

                        <div className="space-y-2">
                            <Label htmlFor="facility-desc">Description</Label>
                            <Input
                                id="facility-desc"
                                value={form.data.description}
                                onChange={(e) =>
                                    form.setData('description', e.target.value)
                                }
                            />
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
                                {editingFacility ? 'Save' : 'Create'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
