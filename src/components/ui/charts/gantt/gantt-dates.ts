export type DateUnit = "day" | "week" | "month" | "year";

const MS_DAY = 86_400_000;

/** Ore lavorative mostrate in ogni giornata */
export const WORKDAY = { start: 7, end: 19 };
const WORKDAY_HOURS = WORKDAY.end - WORKDAY.start;
/** Ore di inizio delle celle di una giornata: 7, 8, … 18 */
export const WORKDAY_CELLS = Array.from(
  { length: WORKDAY_HOURS },
  (_, i) => WORKDAY.start + i,
);

const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());

export const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Differenza in giorni di calendario (immune al DST) */
export const diffDays = (a: Date, b: Date) =>
  Math.round((utc(b) - utc(a)) / MS_DAY);

/** Sposta di n giorni conservando l'orario */
export function shiftDays(d: Date, n: number) {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

/** Quota (0-1) di giornata lavorativa trascorsa all'orario di `d` */
export function workdayFraction(d: Date) {
  const hours = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  return Math.min(1, Math.max(0, (hours - WORKDAY.start) / WORKDAY_HOURS));
}

/** Inverso di `workdayFraction`: l'orario a cui è trascorsa la quota indicata */
export const atWorkdayFraction = (day: Date, fraction: number) =>
  new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    WORKDAY.start,
    0,
    Math.round(fraction * WORKDAY_HOURS * 3600),
  );

export const isMidnight = (d: Date) =>
  d.getTime() === startOfDay(d).getTime();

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
