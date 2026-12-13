export interface CountdownTarget {
  id: 'christmas' | 'new-year';
  label: string;
  targetYear: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isToday: boolean;
  celebrationText: string;
}

export interface HolidayCountdowns {
  christmas: CountdownTarget;
  newYear: CountdownTarget;
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

function decomposeMs(diffMs: number): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const clamped = Math.max(0, diffMs);
  const days = Math.floor(clamped / MS_PER_DAY);
  const hours = Math.floor((clamped % MS_PER_DAY) / MS_PER_HOUR);
  const minutes = Math.floor((clamped % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((clamped % MS_PER_MINUTE) / MS_PER_SECOND);
  return { days, hours, minutes, seconds };
}

/**
 * Computes live countdowns to the next local Christmas Day (Dec 25, 00:00:00)
 * and the next local New Year's Day (Jan 1, 00:00:00).
 */
export function getHolidayCountdowns(now: Date = new Date()): HolidayCountdowns {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 11 = Dec
  const day = now.getDate();

  // Christmas countdown
  const isChristmasToday = month === 11 && day === 25;
  let christmasYear = year;
  if (month === 11 && day > 25) {
    christmasYear = year + 1;
  }
  const christmasTargetDate = new Date(christmasYear, 11, 25, 0, 0, 0, 0);
  const christmasDiff = isChristmasToday ? 0 : Math.max(0, christmasTargetDate.getTime() - now.getTime());
  const christmasParts = decomposeMs(christmasDiff);

  // New Year countdown
  const isNewYearToday = month === 0 && day === 1;
  const newYearTargetYear = isNewYearToday ? year : year + 1;
  const newYearTargetDate = new Date(newYearTargetYear, 0, 1, 0, 0, 0, 0);
  const newYearDiff = isNewYearToday ? 0 : Math.max(0, newYearTargetDate.getTime() - now.getTime());
  const newYearParts = decomposeMs(newYearDiff);

  return {
    christmas: {
      id: 'christmas',
      label: 'Christmas',
      targetYear: christmasYear,
      ...christmasParts,
      totalMs: christmasDiff,
      isToday: isChristmasToday,
      celebrationText: 'Merry Christmas!',
    },
    newYear: {
      id: 'new-year',
      label: `New Year ${newYearTargetYear}`,
      targetYear: newYearTargetYear,
      ...newYearParts,
      totalMs: newYearDiff,
      isToday: isNewYearToday,
      celebrationText: `Happy ${newYearTargetYear}!`,
    },
  };
}

export function padCountdownUnit(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}
