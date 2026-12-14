import { Head, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
import type { BookingSettingsConfig } from '@/types/booking';

export default function AdminSettingsIndex({
    settings,
}: {
    settings: BookingSettingsConfig;
}) {
    const form = useForm({
        slot_duration_minutes: settings.slot_duration_minutes,
        min_advance_hours: settings.min_advance_hours,
        max_advance_days: settings.max_advance_days,
        max_bookings_per_day: settings.max_bookings_per_day,
        cancellation_cutoff_hours: settings.cancellation_cutoff_hours,
        allow_customer_cancellation: settings.allow_customer_cancellation,
        auto_confirm_bookings: settings.auto_confirm_bookings,
        currency: settings.currency,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put('/admin/settings', { preserveScroll: true });
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <Head title="Booking Rules & Settings" />

            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    Configurable Booking Rules
                </h1>
                <p className="text-sm text-muted-foreground">
                    Control slot durations, advance booking windows, daily
                    limits, and cancellation policies.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="max-w-3xl">
                <Card>
                    <CardHeader>
                        <CardTitle>Platform Policies</CardTitle>
                        <CardDescription>
                            Changes apply immediately across court availability
                            and customer dashboards.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-6 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label>Slot Duration</Label>
                            <Select
                                value={String(form.data.slot_duration_minutes)}
                                onValueChange={(v) =>
                                    form.setData(
                                        'slot_duration_minutes',
                                        Number(v),
                                    )
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="30">
                                        30 minutes
                                    </SelectItem>
                                    <SelectItem value="60">
                                        60 minutes (1 hr)
                                    </SelectItem>
                                    <SelectItem value="90">
                                        90 minutes
                                    </SelectItem>
                                    <SelectItem value="120">
                                        120 minutes (2 hrs)
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <InputError
                                message={form.errors.slot_duration_minutes}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Currency</Label>
                            <Select
                                value={form.data.currency}
                                onValueChange={(v) =>
                                    form.setData('currency', v)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="USD">USD ($)</SelectItem>
                                    <SelectItem value="EUR">EUR (€)</SelectItem>
                                    <SelectItem value="GBP">GBP (£)</SelectItem>
                                    <SelectItem value="SGD">SGD ($)</SelectItem>
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.currency} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="min-advance">
                                Minimum Advance Notice (hours)
                            </Label>
                            <Input
                                id="min-advance"
                                type="number"
                                min={0}
                                max={72}
                                value={form.data.min_advance_hours}
                                onChange={(e) =>
                                    form.setData(
                                        'min_advance_hours',
                                        Number(e.target.value),
                                    )
                                }
                            />
                            <InputError
                                message={form.errors.min_advance_hours}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="max-advance">
                                Max Booking Window (days)
                            </Label>
                            <Input
                                id="max-advance"
                                type="number"
                                min={1}
                                max={180}
                                value={form.data.max_advance_days}
                                onChange={(e) =>
                                    form.setData(
                                        'max_advance_days',
                                        Number(e.target.value),
                                    )
                                }
                            />
                            <InputError
                                message={form.errors.max_advance_days}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="max-daily">
                                Max Active Bookings Per Customer / Day
                            </Label>
                            <Input
                                id="max-daily"
                                type="number"
                                min={1}
                                max={20}
                                value={form.data.max_bookings_per_day}
                                onChange={(e) =>
                                    form.setData(
                                        'max_bookings_per_day',
                                        Number(e.target.value),
                                    )
                                }
                            />
                            <InputError
                                message={form.errors.max_bookings_per_day}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="cancel-cutoff">
                                Cancellation Cutoff (hours before start)
                            </Label>
                            <Input
                                id="cancel-cutoff"
                                type="number"
                                min={0}
                                max={168}
                                value={form.data.cancellation_cutoff_hours}
                                onChange={(e) =>
                                    form.setData(
                                        'cancellation_cutoff_hours',
                                        Number(e.target.value),
                                    )
                                }
                            />
                            <InputError
                                message={form.errors.cancellation_cutoff_hours}
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-lg border p-4 sm:col-span-2">
                            <div>
                                <Label htmlFor="allow-cancel">
                                    Allow Customer Self-Cancellation
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Customers may cancel confirmed bookings
                                    before the cutoff window.
                                </p>
                            </div>
                            <Switch
                                id="allow-cancel"
                                checked={form.data.allow_customer_cancellation}
                                onCheckedChange={(checked) =>
                                    form.setData(
                                        'allow_customer_cancellation',
                                        checked,
                                    )
                                }
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-lg border p-4 sm:col-span-2">
                            <div>
                                <Label htmlFor="auto-confirm">
                                    Auto-Confirm New Bookings
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    When off, new bookings require administrator
                                    approval before confirmation.
                                </p>
                            </div>
                            <Switch
                                id="auto-confirm"
                                checked={form.data.auto_confirm_bookings}
                                onCheckedChange={(checked) =>
                                    form.setData(
                                        'auto_confirm_bookings',
                                        checked,
                                    )
                                }
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="border-t pt-4">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            Save Booking Rules
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}
