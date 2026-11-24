// UAE end-of-service gratuity, Federal Decree-Law No. 33 of 2021, Article 51 (private sector, full-time).
// Kept free of imports so the maths can be checked on its own.

export const DAY_MS = 86_400_000;

function parseDate(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  return Date.UTC(+m[1], +m[2] - 1, +m[3]);
}

export interface Service {
  /** Calendar days from the start date to the last working day, both included. */
  totalDays: number;
  /** Days actually counted: total days less unpaid leave. */
  countedDays: number;
  /** Years of service, fractions included (unpaid leave excluded). */
  years: number;
}

/**
 * Service from the first day to the last working day (inclusive). Whole years are counted on anniversaries,
 * the remainder pro rata over 365 days, and unpaid leave days are taken off at 1/365 of a year each.
 */
export function serviceFrom(start: string, lastDay: string, unpaidDays = 0): Service | null {
  const s = parseDate(start), e = parseDate(lastDay);
  if (s === null || e === null) return null;
  const endExcl = e + DAY_MS;
  if (endExcl <= s) return null;
  const sd = new Date(s);
  const anniversary = (n: number) => Date.UTC(sd.getUTCFullYear() + n, sd.getUTCMonth(), sd.getUTCDate());
  let full = new Date(endExcl).getUTCFullYear() - sd.getUTCFullYear();
  while (full > 0 && anniversary(full) > endExcl) full--;
  const remainder = Math.round((endExcl - anniversary(full)) / DAY_MS);
  const totalDays = Math.round((endExcl - s) / DAY_MS);
  const unpaid = Math.min(Math.max(unpaidDays, 0), totalDays);
  const years = Math.max(full + remainder / 365 - unpaid / 365, 0);
  return { totalDays, countedDays: totalDays - unpaid, years };
}

export interface Gratuity {
  daily: number;
  eligible: boolean;
  /** Years counted in each band. */
  firstYears: number;
  beyondYears: number;
  /** 21 days' basic wage per year for the first five years. */
  first: number;
  /** 30 days' basic wage per year after five years. */
  beyond: number;
  uncapped: number;
  cap: number;
  capped: boolean;
  total: number;
}

export function gratuity(basicMonthly: number, years: number): Gratuity {
  const basic = Math.max(basicMonthly, 0);
  const daily = basic / 30;
  const cap = basic * 24;
  const eligible = years >= 1;
  const firstYears = eligible ? Math.min(years, 5) : 0;
  const beyondYears = eligible ? Math.max(years - 5, 0) : 0;
  const first = firstYears * 21 * daily;
  const beyond = beyondYears * 30 * daily;
  const uncapped = first + beyond;
  const capped = uncapped > cap;
  return { daily, eligible, firstYears, beyondYears, first, beyond, uncapped, cap, capped, total: capped ? cap : uncapped };
}
