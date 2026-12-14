import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Search } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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
import { formatPrice } from '@/lib/format';

type CustomerItem = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: 'customer' | 'admin';
    role_label: string;
    is_active: boolean;
    bookings_count: number;
    total_spent_cents: number;
    created_at: string | null;
};

type Props = {
    customers: CustomerItem[];
    filters: {
        search: string;
        role: string;
    };
};

export default function AdminCustomersIndex({ customers, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [role, setRole] = useState(filters.role);
    const [editingUser, setEditingUser] = useState<CustomerItem | null>(null);

    const form = useForm({
        name: '',
        phone: '',
        role: 'customer' as 'customer' | 'admin',
        is_active: true,
    });

    const applyFilters = (overrides: Partial<typeof filters> = {}) => {
        const next = { search, role, ...overrides };
        const query: Record<string, string> = {};
        if (next.search.trim()) query.search = next.search.trim();
        if (next.role && next.role !== 'all') query.role = next.role;

        router.get('/admin/customers', query, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const openEdit = (customer: CustomerItem) => {
        setEditingUser(customer);
        form.setData({
            name: customer.name,
            phone: customer.phone ?? '',
            role: customer.role,
            is_active: customer.is_active,
        });
        form.clearErrors();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;

        form.patch(`/admin/customers/${editingUser.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditingUser(null),
        });
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <Head title="Manage Customers" />

            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    Customers & Accounts
                </h1>
                <p className="text-sm text-muted-foreground">
                    View player accounts, booking activity, roles, and account
                    status.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters();
                        }}
                        className="grid gap-3 sm:grid-cols-3"
                    >
                        <div className="relative sm:col-span-2">
                            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name, email, or phone..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Select
                                value={role}
                                onValueChange={(v) => {
                                    setRole(v);
                                    applyFilters({ role: v });
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All roles
                                    </SelectItem>
                                    <SelectItem value="customer">
                                        Customers
                                    </SelectItem>
                                    <SelectItem value="admin">
                                        Administrators
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Button type="submit" variant="secondary">
                                Search
                            </Button>
                        </div>
                    </form>
                </CardHeader>

                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Account</TableHead>
                                <TableHead>Phone</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Bookings</TableHead>
                                <TableHead>Total Spend</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {customers.map((customer) => (
                                <TableRow key={customer.id}>
                                    <TableCell>
                                        <div className="font-medium">
                                            {customer.name}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {customer.email}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {customer.phone || '—'}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                customer.role === 'admin'
                                                    ? 'default'
                                                    : 'secondary'
                                            }
                                        >
                                            {customer.role_label}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {customer.bookings_count}
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {formatPrice(
                                            customer.total_spent_cents,
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                customer.is_active
                                                    ? 'outline'
                                                    : 'destructive'
                                            }
                                        >
                                            {customer.is_active
                                                ? 'Active'
                                                : 'Suspended'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => openEdit(customer)}
                                        >
                                            <Pencil className="size-3.5" />
                                            Manage
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog
                open={editingUser !== null}
                onOpenChange={(open) => !open && setEditingUser(null)}
            >
                <DialogContent>
                    {editingUser && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <DialogHeader>
                                <DialogTitle>
                                    Manage {editingUser.name}
                                </DialogTitle>
                                <DialogDescription>
                                    {editingUser.email}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-2">
                                <Label htmlFor="cust-name">Name</Label>
                                <Input
                                    id="cust-name"
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData('name', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="cust-phone">Phone</Label>
                                <Input
                                    id="cust-phone"
                                    value={form.data.phone}
                                    onChange={(e) =>
                                        form.setData('phone', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.phone} />
                            </div>

                            <div className="space-y-2">
                                <Label>Role</Label>
                                <Select
                                    value={form.data.role}
                                    onValueChange={(v) =>
                                        form.setData(
                                            'role',
                                            v as 'customer' | 'admin',
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="customer">
                                            Customer
                                        </SelectItem>
                                        <SelectItem value="admin">
                                            Administrator
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-center justify-between rounded-lg border p-3">
                                <div>
                                    <Label htmlFor="cust-active">
                                        Account Active
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Suspended accounts cannot create new
                                        bookings.
                                    </p>
                                </div>
                                <Switch
                                    id="cust-active"
                                    checked={form.data.is_active}
                                    onCheckedChange={(checked) =>
                                        form.setData('is_active', checked)
                                    }
                                />
                            </div>

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditingUser(null)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    {form.processing && <Spinner />}
                                    Save Changes
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
