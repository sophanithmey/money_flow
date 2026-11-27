function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Local calendar date as YYYY-MM-DD (not UTC). */
export function toISODate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO() {
  return toISODate(new Date());
}

/** "Today", "Yesterday", or "12 Nov". null means "today". */
export function formatDateLabel(iso: string | null) {
  if (!iso || iso === todayISO()) return "Today";
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (iso === toISODate(yesterday)) return "Yesterday";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
