// Een periode begint op het moment dat het loon gestort wordt en loopt tot
// het volgende loon, zodat het loon altijd de eerste transactie is. Het loon
// van eind november is het budget voor december, dus de periode heet naar de maand ná de stortingsdag.

// Een INCOME-transactie vanaf dit bedrag geldt als loon.
export const SALARY_MIN = 1000;

// Als er voor een maand (nog) geen loon in de data staat, schatten we de start
// op deze dag van de vorige maand.
const FALLBACK_PAYDAY = 29;

export interface Period {
    key: string; // "YYYY-MM" van de maand waarnaar de periode heet
    start: Date; // inclusief
    end: Date | null; // exclusief; null zolang het volgende loon er nog niet is
}

const monthKey = (year: number, month: number): string => {
    const d = new Date(year, month, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const parseKey = (key: string | undefined): [number, number] | null => {
    const match = key?.match(/^(\d{4})-(\d{2})$/);
    if (!match) return null;
    const month = Number(match[2]) - 1;
    return month >= 0 && month <= 11 ? [Number(match[1]), month] : null;
};

// Loon na de 15e is voor de volgende maand.
const keyForStart = (start: Date): string =>
    start.getDate() >= 15
        ? monthKey(start.getFullYear(), start.getMonth() + 1)
        : monthKey(start.getFullYear(), start.getMonth());

// Bouwt de periodes uit de stortingsdagen van het loon.
export function buildPeriods(salaryDates: Date[]): Period[] {
    const starts = [...salaryDates].sort((a, b) => a.getTime() - b.getTime());

    const periods: Period[] = [];
    for (const start of starts) {
        const key = keyForStart(start);
        // Een tweede grote storting in dezelfde maand start geen nieuwe periode.
        if (periods.some((p) => p.key === key)) continue;
        periods.push({ key, start, end: null });
    }
    periods.forEach((p, i) => (p.end = periods[i + 1]?.start ?? null));
    return periods;
}

function fallbackPeriod(key: string, periods: Period[]): Period {
    const [year, month] = parseKey(key)!;
    const start = new Date(year, month - 1, FALLBACK_PAYDAY);
    // Sluit aan op het eerste loon erna, ook als dat later op de dag valt.
    let end = new Date(year, month, FALLBACK_PAYDAY);
    const later = periods.find((p) => p.start > start);
    if (later && later.start < new Date(year, month, FALLBACK_PAYDAY + 1))
        end = later.start;
    return { key, start, end };
}

export function periodFromKey(key: string, periods: Period[]): Period {
    return (
        periods.find((p) => p.key === key) ?? fallbackPeriod(key, periods)
    );
}

export function currentPeriodKey(today: Date, periods: Period[]): string {
    const started = periods.filter((p) => p.start <= today);
    if (started.length) return started[started.length - 1].key;
    return today.getDate() >= FALLBACK_PAYDAY
        ? monthKey(today.getFullYear(), today.getMonth() + 1)
        : monthKey(today.getFullYear(), today.getMonth());
}

export function shiftKey(key: string, delta: number): string {
    const [year, month] = parseKey(key)!;
    return monthKey(year, month + delta);
}

export function isValidKey(key: string | undefined): key is string {
    return parseKey(key) !== null;
}
