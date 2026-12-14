import {
    Car,
    Coffee,
    ShieldCheck,
    ShoppingBag,
    ShowerHead,
    Snowflake,
    Sparkles,
    Trophy,
    Wifi,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';

const iconMap: Record<string, React.ComponentType<LucideProps>> = {
    snowflake: Snowflake,
    car: Car,
    'shower-head': ShowerHead,
    'shopping-bag': ShoppingBag,
    coffee: Coffee,
    wifi: Wifi,
    trophy: Trophy,
    sparkles: Sparkles,
};

export function FacilityIcon({
    icon,
    className = 'size-4',
}: {
    icon: string;
    className?: string;
}) {
    const IconComponent = iconMap[icon] ?? ShieldCheck;
    return <IconComponent className={className} aria-hidden="true" />;
}
