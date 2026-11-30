export type InsightsDateWindows = {
  today: string;
  elapsedDays: number;
  currentMonthStart: string;
  currentMonthEnd: string;
  prevMonthStart: string;
  prevMonthEquivalentEnd: string;
  lookbackStart: string;
  periodLabel: string;
  comparisonPeriodLabel: string;
};

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: string, delta: number): string {
  const d = parseIsoDate(iso);
  d.setDate(d.getDate() + delta);
  return toIsoDate(d);
}

export function formatShortDate(iso: string): string {
  const d = parseIsoDate(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * Computes current month-to-date and the equivalent day-range in the previous month
 * so comparisons are always apples-to-apples (e.g. Nov 1–15 vs Oct 1–15).
 */
export function getInsightsDateWindows(
  referenceDate: Date = new Date(),
): InsightsDateWindows {
  const y = referenceDate.getFullYear();
  const m = referenceDate.getMonth();
  const day = referenceDate.getDate();

  const today = toIsoDate(referenceDate);
  const currentMonthStart = toIsoDate(new Date(y, m, 1));
  const currentMonthEnd = today;

  const prevMonthDate = new Date(y, m - 1, 1);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonth = prevMonthDate.getMonth();
  const daysInPrevMonth = new Date(prevYear, prevMonth + 1, 0).getDate();
  const prevEquivalentDay = Math.min(day, daysInPrevMonth);

  const prevMonthStart = toIsoDate(new Date(prevYear, prevMonth, 1));
  const prevMonthEquivalentEnd = toIsoDate(
    new Date(prevYear, prevMonth, prevEquivalentDay),
  );

  const lookbackStart = addDays(today, -89);

  const currentMonthName = referenceDate.toLocaleDateString("en-US", {
    month: "short",
  });
  const prevMonthName = prevMonthDate.toLocaleDateString("en-US", {
    month: "short",
  });

  const periodLabel = `${currentMonthName} 1–${day}`;
  const comparisonPeriodLabel = `${prevMonthName} 1–${prevEquivalentDay}`;

  return {
    today,
    elapsedDays: day,
    currentMonthStart,
    currentMonthEnd,
    prevMonthStart,
    prevMonthEquivalentEnd,
    lookbackStart,
    periodLabel,
    comparisonPeriodLabel,
  };
}
