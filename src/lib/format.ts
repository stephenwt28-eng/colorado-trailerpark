// Dates saved as plain calendar days ("2026-12-01") are shown in UTC so they
// never shift by a day. Timestamps are shown in Leadville's time zone.
export function formatDate(value: string | null) {
  if (!value) return "";
  const isPlainDate = /^\d{4}-\d{2}-\d{2}$/.test(value);
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: isPlainDate ? "UTC" : "America/Denver",
  }).format(new Date(value));
}

// Today's date in Leadville as YYYY-MM-DD, for <input type="date"> defaults.
export function todayInLeadville() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Denver",
  }).format(new Date());
}

// Sorts lot numbers the way people expect: 2 before 10.
export function byLotNumber(a: { lot_number: string }, b: { lot_number: string }) {
  return a.lot_number.localeCompare(b.lot_number, undefined, { numeric: true });
}
