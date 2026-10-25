/**
 * Minimum-age rule for the date of birth field.
 *
 * Kept here rather than inline in the form so the date picker's upper bound and
 * the schema check are driven by one definition and cannot drift apart — the
 * picker greys out ineligible dates, the schema catches anything that arrives
 * another way (typed input, autofill, a restored draft).
 */

export const MINIMUM_AGE_YEARS = 16;

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/**
 * The latest date of birth that still satisfies the minimum age — i.e. the
 * newest date the picker may allow. Pass `today` in tests to pin the result.
 */
export function maxBirthDate(today: Date = new Date()): Date {
  const limit = startOfDay(today);
  limit.setFullYear(limit.getFullYear() - MINIMUM_AGE_YEARS);
  return limit;
}

/**
 * Accepts both shapes the form produces: the ISO string used for defaults
 * ("1998-09-11") and the full date string DateField emits via String(date).
 */
export function isOldEnough(
  value: string | Date | null | undefined,
  today: Date = new Date()
): boolean {
  if (!value) return false;

  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return false;

  return startOfDay(parsed).getTime() <= maxBirthDate(today).getTime();
}
