import test from 'node:test';
import assert from 'node:assert/strict';
import { getHolidayCountdowns, padCountdownUnit } from './holidayCountdown.ts';

test('getHolidayCountdowns calculates exact days, hours, minutes, seconds before Christmas', () => {
  // Dec 13, 2026 at 01:25:00 local time -> 11d 22h 35m 00s to Christmas, 18d 22h 35m 00s to New Year 2027
  const sample = new Date(2026, 11, 13, 1, 25, 0, 0);
  const { christmas, newYear } = getHolidayCountdowns(sample);

  assert.equal(christmas.isToday, false);
  assert.equal(christmas.targetYear, 2026);
  assert.equal(christmas.days, 11);
  assert.equal(christmas.hours, 22);
  assert.equal(christmas.minutes, 35);
  assert.equal(christmas.seconds, 0);

  assert.equal(newYear.isToday, false);
  assert.equal(newYear.targetYear, 2027);
  assert.equal(newYear.days, 18);
  assert.equal(newYear.hours, 22);
  assert.equal(newYear.minutes, 35);
  assert.equal(newYear.seconds, 0);
});

test('getHolidayCountdowns detects Christmas Day and rolls over Dec 26 to next year Christmas', () => {
  const xmasDay = new Date(2026, 11, 25, 10, 30, 0, 0);
  const onXmas = getHolidayCountdowns(xmasDay);
  assert.equal(onXmas.christmas.isToday, true);
  assert.equal(onXmas.christmas.totalMs, 0);
  assert.equal(onXmas.newYear.targetYear, 2027);
  assert.equal(onXmas.newYear.days, 6);

  const boxingDay = new Date(2026, 11, 26, 0, 0, 0, 0);
  const afterXmas = getHolidayCountdowns(boxingDay);
  assert.equal(afterXmas.christmas.isToday, false);
  assert.equal(afterXmas.christmas.targetYear, 2027);
  assert.equal(afterXmas.christmas.days, 364);
  assert.equal(afterXmas.newYear.targetYear, 2027);
  assert.equal(afterXmas.newYear.days, 6);
});

test('getHolidayCountdowns detects New Year Day and pads units cleanly', () => {
  const newYearDay = new Date(2027, 0, 1, 8, 15, 5, 0);
  const { christmas, newYear } = getHolidayCountdowns(newYearDay);

  assert.equal(newYear.isToday, true);
  assert.equal(newYear.targetYear, 2027);
  assert.equal(newYear.totalMs, 0);

  assert.equal(christmas.isToday, false);
  assert.equal(christmas.targetYear, 2027);
  assert.ok(christmas.days >= 357 && christmas.days <= 358);

  assert.equal(padCountdownUnit(3), '03');
  assert.equal(padCountdownUnit(12), '12');
});
