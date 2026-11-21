// Helpers for spreadsheet-friendly downloads.

// Turns one value into a safe CSV cell.
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let s = String(value);
  // Stop text that starts with = + - @ from running as a spreadsheet formula
  // (phone numbers like +63917... are fine).
  if (
    typeof value === "string" &&
    /^[=+\-@\t\r]/.test(s) &&
    !/^\+[\d\s()-]+$/.test(s)
  ) {
    s = `'${s}`;
  }
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(
  columns: { header: string; get: (row: Record<string, unknown>) => unknown }[],
  rows: Record<string, unknown>[]
): string {
  const lines = [columns.map((c) => csvCell(c.header)).join(",")];
  for (const row of rows) lines.push(columns.map((c) => csvCell(c.get(row))).join(","));
  // The leading mark helps Excel read accents and the peso sign correctly
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}
