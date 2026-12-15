export type DateUnit = "day" | "week" | "month" | "year";

const MS_DAY = 86_400_000;
const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());

export const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Differenza in giorni di calendario (immune al DST) */
export const diffDays = (a: Date, b: Date) =>
  Math.round((utc(b) - utc(a)) / MS_DAY);

export function floorTo(d: Date, unit: DateUnit): Date {
  switch (unit) {
    case "day":
      return startOfDay(d);
    case "week": // settimana che inizia di lunedì
      return addDays(d, -((d.getDay() + 6) % 7));
    case "month":
      return new Date(d.getFullYear(), d.getMonth(), 1);
    case "year":
      return new Date(d.getFullYear(), 0, 1);
  }
}

export function addUnit(d: Date, unit: DateUnit): Date {
  switch (unit) {
    case "day":
      return addDays(d, 1);
    case "week":
      return addDays(d, 7);
    case "month":
      return new Date(d.getFullYear(), d.getMonth() + 1, 1);
    case "year":
      return new Date(d.getFullYear() + 1, 0, 1);
  }
}

export function segments(from: Date, to: Date, unit: DateUnit) {
  const out: { start: Date; end: Date }[] = [];
  for (let cur = floorTo(from, unit); cur < to; ) {
    const next = addUnit(cur, unit);
    out.push({ start: cur, end: next });
    cur = next;
  }
  return out;
}
