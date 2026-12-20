/** "Thu 12 – Sat 14 Mar 2027" for the booking summary. Trip dates are calendar dates. */
export function tripDatesLabel(start: string, end: string): string {
  const fmt = (value: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options })
      .format(new Date(`${value}T00:00:00Z`))
      .replace(",", "");
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  const first = fmt(
    start,
    sameMonth ? { weekday: "short", day: "numeric" } : { weekday: "short", day: "numeric", month: "short" },
  );
  const last = fmt(end, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  return start === end ? last : `${first} – ${last}`;
}
