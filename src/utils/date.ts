const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const SHORT_WEEKDAY_LABELS = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function getMonthKey(year: number, monthIndex: number): string {
  return `${year}-${pad2(monthIndex + 1)}`;
}

export function getTodayKey(): string {
  const now = new Date();
  return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  return getMonthKey(now.getFullYear(), now.getMonth());
}

export function parseMonthKey(monthKey: string): { year: number; monthIndex: number } {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  return {
    year: Number.isFinite(year) ? year : new Date().getFullYear(),
    monthIndex: Number.isFinite(monthIndex) ? monthIndex : new Date().getMonth(),
  };
}

export function parseDateKey(dateKey: string): {
  year: number;
  monthIndex: number;
  day: number;
} {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const now = new Date();
  return {
    year: Number(yearStr) || now.getFullYear(),
    monthIndex: (Number(monthStr) || now.getMonth() + 1) - 1,
    day: Number(dayStr) || now.getDate(),
  };
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const { year, monthIndex } = parseMonthKey(monthKey);
  const d = new Date(year, monthIndex + deltaMonths, 1);
  return getMonthKey(d.getFullYear(), d.getMonth());
}

export function formatMonthLabel(monthKey: string): string {
  const { year, monthIndex } = parseMonthKey(monthKey);
  return `${MONTH_NAMES[monthIndex]} ${year}`;
}

export function formatShortMonthLabel(monthKey: string): string {
  const { year, monthIndex } = parseMonthKey(monthKey);
  return `${SHORT_MONTH_NAMES[monthIndex]} ${year}`;
}

export function formatTodayHeading(dateKey: string): {
  weekday: string;
  dateText: string;
} {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const dateObj = new Date(year, monthIndex, day);
  return {
    weekday: WEEKDAY_NAMES[dateObj.getDay()],
    dateText: `${day} ${MONTH_NAMES[monthIndex]} ${year}`,
  };
}

export function formatShortDate(dateKey: string): string {
  const { monthIndex, day } = parseDateKey(dateKey);
  return `${pad2(day)} ${SHORT_MONTH_NAMES[monthIndex]}`;
}

export function formatFullDate(dateKey: string): string {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const dateObj = new Date(year, monthIndex, day);
  const weekday = WEEKDAY_NAMES[dateObj.getDay()].slice(0, 3);
  return `${weekday}, ${day} ${SHORT_MONTH_NAMES[monthIndex]} ${year}`;
}

export function isFutureDate(dateKey: string, referenceKey = getTodayKey()): boolean {
  return dateKey > referenceKey;
}

export function isFutureMonth(
  monthKey: string,
  referenceMonthKey = getCurrentMonthKey()
): boolean {
  return monthKey > referenceMonthKey;
}

export interface CalendarCell {
  key: string;
  dateKey: string | null;
  day: number | null;
}

/**
 * Returns rows of 7 cells representing a local Sun-Sat monthly calendar grid.
 */
export function buildCalendarWeeks(monthKey: string): CalendarCell[][] {
  const { year, monthIndex } = parseMonthKey(monthKey);
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells: CalendarCell[] = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push({ key: `empty-start-${i}`, dateKey: null, day: null });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = toDateKey(year, monthIndex, day);
    cells.push({ key: dateKey, dateKey, day });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    for (let i = 0; i < 7 - remainder; i += 1) {
      cells.push({ key: `empty-end-${i}`, dateKey: null, day: null });
    }
  }

  const weeks: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}
