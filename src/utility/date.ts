// src/utils/date.ts
import dayjs from "@/plugins/dayjs";
import type { DurationUnitType } from "dayjs/plugin/duration";

const TZ = "Europe/Rome";
const DATE_FORMAT = "YYYY-MM-DD";
const TIMESTAMP_FORMAT = `${DATE_FORMAT}THH:mm:ss`;

export const today = (): string => dayjs.tz().format(DATE_FORMAT);

export const yesterday = (): string =>
  dayjs.tz().subtract(1, "day").format(DATE_FORMAT);

export const now = (): string => dayjs.tz().format(TIMESTAMP_FORMAT);

export const toDbDate = (d: dayjs.ConfigType): string =>
  dayjs(d).tz(TZ).format(DATE_FORMAT);

export const toDbTimestamp = (d: dayjs.ConfigType): string =>
  dayjs(d).tz(TZ).format(TIMESTAMP_FORMAT);

export const fromDbTimestamp = (s: string): dayjs.Dayjs =>
  dayjs.tz(s, TIMESTAMP_FORMAT, TZ);

export const fromDbDate = (s: string): dayjs.Dayjs =>
  dayjs.tz(s, DATE_FORMAT, TZ);

export const formatDataOra = (data?: string, format?: string) =>
  data ? dayjs(data).format(format ? format : "DD/MM/YYYY HH:mm") : "";

export const humanizeDuration = (
  d: number,
  format: DurationUnitType,
  suffixes = false,
) => dayjs.duration(d, format).humanize(suffixes);

export function getDuration(dataInizio: string, dataFine: string) {
  const dateFine = dayjs(dataFine);
  const dateInizio = dayjs(dataInizio);
  return dateFine.diff(dateInizio);
}

export function formatDuration(
  duration: number | undefined,
  unit: any,
  variant = "default",
  excludeUnits: any = [],
) {
  const units: any = {
    millisecondi: 1,
    secondi: 1000,
    minuti: 1000 * 60,
    ore: 1000 * 60 * 60,
  };

  const variants: any = {
    default: {
      ora: "ora",
      ore: "ore",
      minuto: "minuto",
      minuti: "minuti",
      secondo: "secondo",
      secondi: "secondi",
      millisecondi: "millisecondi",
    },
    compact: {
      ora: "h",
      ore: "h",
      minuto: "m",
      minuti: "m",
      secondo: "s",
      secondi: "s",
      millisecondi: "ms",
    },
  };

  if (!units[unit]) {
    throw new Error(
      "Unità di misura non valida. Usare: 'millisecondi', 'secondi', 'minuti', 'ore'.",
    );
  }

  if (!variants[variant]) {
    throw new Error("Variant non valida. Usare: 'default', 'compact'.");
  }

  if (!duration) {
    return "0";
  }

  const milliseconds = duration * units[unit];

  const hours = Math.floor(milliseconds / (1000 * 60 * 60));
  const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);
  const millis = milliseconds % 1000;

  let parts = [];

  if (hours > 0 && !excludeUnits.includes("ore")) {
    parts.push(
      hours +
        (hours === 1
          ? ` ${variants[variant].ora}`
          : ` ${variants[variant].ore}`),
    );
  }
  if (minutes > 0 && !excludeUnits.includes("minuti")) {
    parts.push(
      minutes +
        (minutes === 1
          ? ` ${variants[variant].minuto}`
          : ` ${variants[variant].minuti}`),
    );
  }
  if (seconds > 0 && (!excludeUnits.includes("secondi") || parts.length == 0)) {
    parts.push(
      seconds +
        (seconds === 1
          ? ` ${variants[variant].secondo}`
          : ` ${variants[variant].secondi}`),
    );
  }
  if (millis > 0 && parts.length === 0) {
    // Show milliseconds only if there are no hours, minutes, or seconds
    parts.push(`${millis} ${variants[variant].millisecondi}`);
  }

  return parts.join(" e ");
}
