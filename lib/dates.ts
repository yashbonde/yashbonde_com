const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// These read the parts of "2026-12-09" directly, so time zones can't shift them.
export function yearOf(date?: string): string {
    return date?.slice(0, 4) ?? "";
}

export function monthOf(date?: string): string {
    return date ? MONTHS[Number(date.slice(5, 7)) - 1] ?? "" : "";
}

// "2026-12-09" -> "Dec 2026"
export function monthYear(date?: string): string {
    return `${monthOf(date)} ${yearOf(date)}`.trim();
}
