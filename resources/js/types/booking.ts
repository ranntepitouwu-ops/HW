export type FacilitySummary = {
    id: number;
    name: string;
    slug: string;
    icon: string;
    description?: string | null;
};

export type CourtPhotoItem = {
    id?: number;
    url: string;
    caption?: string | null;
    is_primary: boolean;
};

export type TimeSlot = {
    start_time: string;
    end_time: string;
    label: string;
    price_cents: number;
    is_available: boolean;
    reason: 'booked' | 'past' | 'cutoff' | 'unavailable' | null;
};

export type OpeningHourItem = {
    day_of_week: number;
    day_name: string;
    open_time: string;
    close_time: string;
    is_closed: boolean;
};

export type CourtCardItem = {
    id: number;
    name: string;
    slug: string;
    surface_type: string;
    is_indoor: boolean;
    hourly_rate_cents: number;
    status: 'active' | 'maintenance' | 'inactive';
    description: string | null;
    primary_photo: string;
    venue: {
        id: number;
        name: string;
        slug: string;
        city: string;
        address: string;
    };
    facilities: FacilitySummary[];
    available_slots_count: number;
    next_available_slot: TimeSlot | null;
    is_open_on_date: boolean;
};

export type CourtDetail = {
    id: number;
    name: string;
    slug: string;
    surface_type: string;
    is_indoor: boolean;
    hourly_rate_cents: number;
    description: string | null;
    rules: string | null;
    status: 'active' | 'maintenance' | 'inactive';
    photos: CourtPhotoItem[];
    facilities: FacilitySummary[];
    venue: {
        id: number;
        name: string;
        description: string | null;
        address: string;
        city: string;
        postal_code: string | null;
        phone: string | null;
        email: string | null;
        opening_hours: OpeningHourItem[];
    };
};

export type CourtAvailability = {
    is_open: boolean;
    closed_reason: string | null;
    opening_hour: {
        open_time: string;
        close_time: string;
        is_closed: boolean;
    } | null;
    slots: TimeSlot[];
};

export type BookingSettingsConfig = {
    slot_duration_minutes: number;
    min_advance_hours: number;
    max_advance_days: number;
    max_bookings_per_day: number;
    cancellation_cutoff_hours: number;
    allow_customer_cancellation: boolean;
    auto_confirm_bookings: boolean;
    currency: string;
};

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export type BookingItem = {
    id: number;
    reference: string;
    booking_date: string;
    booking_date_formatted: string;
    start_time: string;
    end_time: string;
    time_range: string;
    duration_minutes: number;
    hourly_rate_cents: number;
    total_price_cents: number;
    status: BookingStatus;
    status_label: string;
    notes: string | null;
    cancelled_at: string | null;
    cancellation_reason: string | null;
    can_cancel: boolean;
    cancellation_blocked_reason: string | null;
    cancellation_deadline_formatted: string;
    is_upcoming: boolean;
    created_at: string | null;
    user: {
        id: number;
        name: string;
        email: string;
        phone: string | null;
    };
    court: {
        id: number;
        name: string;
        slug: string;
        surface_type: string;
        primary_photo: string;
        venue: {
            id: number;
            name: string;
            address: string;
            city: string;
            phone: string | null;
        };
    };
};
