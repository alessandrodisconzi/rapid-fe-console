// src/plugins/dayjs.ts
import dayjs, { type PluginFunc } from "dayjs";
import "dayjs/locale/it";

import advancedFormat from "dayjs/plugin/advancedFormat";
import arraySupport from "dayjs/plugin/arraySupport";
import bigIntSupport from "dayjs/plugin/bigIntSupport";
import calendar from "dayjs/plugin/calendar";
import customParseFormat from "dayjs/plugin/customParseFormat";
import dayOfYear from "dayjs/plugin/dayOfYear";
import duration from "dayjs/plugin/duration";
import isBetween from "dayjs/plugin/isBetween";
import isLeapYear from "dayjs/plugin/isLeapYear";
import isoWeek from "dayjs/plugin/isoWeek";
import isoWeeksInYear from "dayjs/plugin/isoWeeksInYear";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import isToday from "dayjs/plugin/isToday";
import isTomorrow from "dayjs/plugin/isTomorrow";
import isYesterday from "dayjs/plugin/isYesterday";
import localeData from "dayjs/plugin/localeData";
import localizedFormat from "dayjs/plugin/localizedFormat";
import minMax from "dayjs/plugin/minMax";
import objectSupport from "dayjs/plugin/objectSupport";
import quarterOfYear from "dayjs/plugin/quarterOfYear";
import relativeTime from "dayjs/plugin/relativeTime";
import timezone from "dayjs/plugin/timezone";
import toArray from "dayjs/plugin/toArray";
import toObject from "dayjs/plugin/toObject";
import updateLocale from "dayjs/plugin/updateLocale";
import utc from "dayjs/plugin/utc";
import weekday from "dayjs/plugin/weekday";
import weekOfYear from "dayjs/plugin/weekOfYear";
import weekYear from "dayjs/plugin/weekYear";

[
  advancedFormat,
  arraySupport,
  bigIntSupport,
  calendar,
  customParseFormat,
  dayOfYear,
  duration,
  isBetween,
  isLeapYear,
  isoWeek,
  isoWeeksInYear,
  isSameOrAfter,
  isSameOrBefore,
  isToday,
  isTomorrow,
  isYesterday,
  localeData,
  localizedFormat,
  minMax,
  objectSupport,
  quarterOfYear,
  relativeTime,
  toArray,
  toObject,
  updateLocale,
  weekday,
  weekOfYear,
  weekYear,
  utc,
  timezone, // utc prima di timezone
].forEach((plugin: PluginFunc<any>) => dayjs.extend(plugin));

dayjs.locale("it");
dayjs.tz.setDefault("Europe/Rome");

export default dayjs;
