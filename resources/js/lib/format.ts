export function formatPrice(cents: number, currency = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
    }).format(cents / 100);
}

export function formatDuration(minutes: number): string {
    if (minutes < 60) {
        return `${minutes} min`;
    }
    const hours = minutes / 60;
    return Number.isInteger(hours)
        ? `${hours} ${hours === 1 ? 'hour' : 'hours'}`
        : `${hours.toFixed(1)} hours`;
}
